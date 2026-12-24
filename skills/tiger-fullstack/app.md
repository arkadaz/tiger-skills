# The app

For a screen, a widget, and the Rust functions a screen calls.

## The app: Flutter draws, Rust does

- Dart builds widgets and nothing else. A Dart function does one of three things: it builds a widget, calls a Rust function, or puts that function's answer on the screen with `setState`.
- Everything else is a Rust function: every rule, every check of what the user typed, every call to the backend, every conversion, every date and money format, and all state that outlives one screen.
- `app/` is made once with `flutter_rust_bridge_codegen create app`, which writes the Flutter app, `app/rust` and `flutter_rust_bridge.yaml`.
- `app/rust` is thin. Each function calls `app_core` and converts its answer into the types Dart sees. After a function changes, `flutter_rust_bridge_codegen generate` writes the Dart side into `lib/src/rust/` again, and nobody edits it.
- `app_core` also runs in the browser. Its traits return `impl Future` with no `Send` bound, because a future in the browser is not `Send`. It calls the backend with reqwest over rustls, so no image needs OpenSSL.
- Some things only the platform can do: open the system browser, use the secure store, the camera, a file picker or push. For those, the Dart function is passed into the Rust call as an argument (`impl Fn(String) -> DartFnFuture<String>`). Rust still decides, and Dart only carries the result back.
- A single answer comes back as a `Future`, shown with `FutureBuilder`. A value that keeps changing, such as progress or live results, comes from Rust as a stream (`StreamSink`), shown with `StreamBuilder`.
- A Rust function that fails returns `Err(Problem)`, and Dart receives it as an exception of that type. Rust writes what the screen shows: `message`, and for a 422, `fields`, the reason for each field, taken from the backend's `errors`. The screen puts each reason under its field and shows `message` otherwise. Never the backend's `title`: for `about:blank` it is only the status, such as "Unprocessable Entity".
- `app_core` accepts only the status the endpoint promises on success, such as 201 for a create and 204 for a delete. Any other answer, a 200 from a proxy page included, is a `Problem`.
- Every screen that loads data shows four states: loading, empty, failed, and loaded. They are leaves of the decision tree.
- A dialog has a leaf for each of its buttons, and one for closing it without a choice (Escape, a tap outside, the back button), which does what Cancel does.
- A dialog that sends a request cannot be left while the request is on its way: every button is off, and `PopScope(canPop: !saving)` inside the dialog holds it open, because a tap outside and Escape both go through `Navigator.maybePop`. It closes when the answer comes. Not `barrierDismissible: false`: that is fixed when the dialog opens and would also stop a tap outside from cancelling before Save. Otherwise the service saves what the screen never shows.
- A button repeated on every row is named for its row, so a screen reader and the browser check can tell the rows apart: `IconButton(tooltip: 'Delete ${note.title}', ...)`, or `Text('Delete', semanticsLabel: 'Delete ${note.title}')` on a text button.
- A `Card` merges all its texts into one node, so its title alone cannot be found. Build it as `Card(semanticContainer: false, ...)`. A `Semantics(explicitChildNodes: true)` around the card does not stop the merge.
- Anything used twice is one widget in `lib/widgets/`. Buttons, inputs, cards and dialogs come from one UI package, `shadcn_ui` or Material 3, and are never built by hand. Colors, corners, spacing and dark mode live in `lib/theme.dart`.
- Fonts ship with the app, one for every script it shows, such as Thai, so text never waits for a font server.
- The backend's address: on the web it is the page's own origin, read in Rust. On every other platform it is given at build time in `API_BASE` and read with `env!("API_BASE")`, so a build without it fails. `app/rust` builds the one API client from it the first time a function needs it, keeps it in a `OnceLock`, and hands it to `app_core`.

The Rust that a screen calls, in `app/rust/src/api/notes.rs`:

```rust
static CLIENT: OnceLock<ApiClient> = OnceLock::new();

pub async fn list_notes() -> Result<NotePage, Problem> {
    let page = app_core::notes::list(client()).await?;
    Ok(NotePage::from(page))
}

pub async fn add_note(title: String) -> Result<Note, Problem> {
    let note = app_core::notes::add(client(), &title).await?;
    Ok(Note::from(note))
}

fn client() -> &'static ApiClient {
    CLIENT.get_or_init(|| ApiClient::new(settings::api_base()))
}
```

The screen, in Dart:

```dart
class NotesScreen extends StatefulWidget {
  const NotesScreen({super.key});

  @override
  State<NotesScreen> createState() => NotesScreenState();
}

class NotesScreenState extends State<NotesScreen> {
  final title = TextEditingController();
  Future<NotePage> notes = listNotes();
  Problem? refused;

  Future<void> add() async {
    try {
      await addNote(title: title.text);
    } on Problem catch (problem) {
      setState(() => refused = problem);
      return;
    }
    title.clear();
    setState(() {
      refused = null;
      notes = listNotes();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        TextField(
          controller: title,
          decoration: InputDecoration(
            labelText: 'New note',
            errorText: refused?.fields['title'] ?? refused?.message,
          ),
        ),
        FilledButton(onPressed: add, child: const Text('Add')),
        FutureBuilder(
          future: notes,
          builder: (context, result) {
            if (result.connectionState != ConnectionState.done) return const Text('Loading…');
            if (result.error case Problem problem) return Text(problem.message);
            final items = result.data!.items;
            if (items.isEmpty) return const Text('No notes yet.');
            return Column(children: [for (final note in items) NoteCard(note: note)]);
          },
        ),
      ],
    );
  }
}
```

## Prove it

| Run | Must show |
|---|---|
| `(cd app && dart format --output=none --set-exit-if-changed lib integration_test && flutter analyze)` | nothing to fix |
| `grep -rnF -e 'package:http/' -e 'package:dio/' -e 'dart:convert' -e 'RegExp(' -e 'DateFormat' -e 'NumberFormat' --include='*.dart' --exclude-dir=rust app/lib` | nothing: no logic in Dart |

- The web build is checked with Playwright in a real browser, against `web` from compose, the way users get it. Not `flutter drive`: it serves the app from its own address, where `/api/` is not the backend. Flutter draws on a canvas, so:
  - First run `document.querySelector('flt-semantics-placeholder').click()` in the page to turn on its accessibility tree.
  - Search only inside that tree: `screen = page.locator('flt-semantics-host')`, then `screen.get_by_role('textbox')`, `screen.get_by_role('button', name='Add')`, `screen.get_by_text('Buy milk', exact=True)`. Flutter also copies every message it announces, such as a snackbar, into a hidden element outside the tree, so a search of the whole page now and then finds the text twice and the check fails at random.
  - Click a text field before `fill`. Flutter ignores `fill` on a field that has no focus, now and then, so a check that skips the click passes most runs and fails some.
  - The check's own calls to the API, to set up its data, carry a timeout: `urlopen(request, timeout=10)`. A check that hangs proves nothing.
  - In the browser, Flutter often spends the first Escape on focus, leaving the text field or moving into the dialog, and closes the dialog on the second. `autofocus` does not change that. A check that closes a dialog with Escape presses it until the dialog is gone, at most twice, then checks what Escape must do: nothing was sent and the old value stays. A check that expects Escape to leave the dialog open presses it twice, so a press spent on focus does not pass for a refusal.
- On Windows, macOS, Linux or an emulator, the screens are checked with `flutter test integration_test -d <device>`, against the compose stack. Find things by visible text or label (`find.text`, `find.widgetWithText`, `find.bySemanticsLabel`), never by a `Key` made for the test. Tap and type as a user does, and read what the screen shows. A widget test alone does not verify a screen.
- The rules are tested in Rust. Domain tests run in `crates/domain`, and use case tests run in `app_core` against an in-memory version of the API client.

## Smells

| The smell | The fix |
|---|---|
| `if`, a calculation, a parse or an HTTP call in Dart | a Rust function |
| a date or a price formatted in Dart | formatted in Rust |
| "Unprocessable Entity" on the screen | Rust's `message`, and each field's reason under its field |
| a Rust type written again by hand in Dart | generated by flutter_rust_bridge |
| the same widget built twice | one widget in `lib/widgets/` |
| a WebView for sign-in | the system browser |
| a token in SharedPreferences or a file | Keychain or Keystore |
