---
name: tiger-terraform
description: Infrastructure the way a principal engineer does it, on any cloud, in Terraform and, when the project has a cluster, Kubernetes with Argo CD. The newest stable version of everything, looked up and then pinned, and code and plans simple enough for a person to inspect. Covers the layout of infra/, state, variables, the network (VPC, subnets, access rules), secrets and Vault, Kubernetes (GKE, EKS), GitOps, machine learning jobs, least privilege, nothing public by default, the menu of parts with what to start with and when to add more, and a plan shown in plain words before any apply. Use when adding or changing cloud resources, networking, permissions, databases, queues, storage, clusters, Kubernetes files, GitOps or deployment setup, and when reviewing them.
---

# Infrastructure

All infrastructure is code, under `infra/`. Nothing is created or changed by hand in a console. If it is not in the code, it does not exist.

Two rules decide the rest:

1. **The newest first.** The newest stable version, and the newest way to do a thing.
2. **A person can inspect it.** Someone who never used Terraform opens a file and can say what exists.

When the two pull apart, the second wins: a new feature is used when it makes the code shorter or safer, never because it is new.

The rules of `tiger-code-quality` hold here too: reuse first, plain names, no comments, nothing left behind.

## You never apply

- You write the code and produce the plan. You never run `terraform apply`, `terraform destroy`, `kubectl apply`, `helm install` or `argocd app sync` unless the user asks for it in this conversation.
- With GitOps a merge is an apply. Never merge or push to the branch Argo CD watches.
- A plan that destroys or replaces anything that holds data, such as a database, a bucket, a volume or a queue, stops the work. Show the user that line and ask.
- A plan is read line by line. "It planned without errors" is not a review.

## The newest first

The version you remember is old. Look it up every time, before you write it:

```bash
curl -s https://checkpoint-api.hashicorp.com/v1/check/terraform | grep -oE '"current_version":"[^"]+"'
curl -s https://registry.terraform.io/v1/providers/hashicorp/google | grep -oE '"version":"[^"]+"' | head -1
```

Put the provider's own name in the second line. A chart, an image or a tool: the latest release on its own page. No network: say which versions you could not check.

- **Then pin it.** `required_version = "~> 1.17"` and each provider as `"~> 8.12"`. The `.terraform.lock.hcl` of each environment holds the exact versions and is committed. Never an alpha, a beta or a release candidate, and never `latest`.
- **The newest the cloud offers.** A managed cluster or database is behind the newest release. Take the newest version the cloud lists as supported.
- **A project that is behind** is brought up first, as a task of its own: `terraform init -upgrade`, then a plan that changes nothing. A new major version is the user's choice: say what it breaks, from its upgrade guide, and ask.
- **The machine is behind**: say so and ask the user to upgrade it. Never lower the pinned version to fit a machine.
- **Read the argument before you write it**, in the provider's current page for that resource or with `terraform providers schema -json`. A deprecation warning is fixed, never left.
- **Renovate** keeps it true afterwards: it opens a pull request for each new version. A new project gets a `renovate.json`. It reads `.tf` and `kustomization.yaml` files by itself, and needs `managerFilePatterns` for the other files in `infra/k8s/`.

| The old way | The newest way | Since |
|---|---|---|
| a DynamoDB table to lock state in S3 | `use_lockfile = true` | 1.11 |
| a password in a variable or from `random_password`, which the state keeps | no password, or one the state never sees: see "Secrets" | 1.11 |
| `terraform state mv`, `state rm`, `import` | `moved`, `removed` and `import` blocks, seen in the plan | 1.7 |
| clicking through the console to find what was made by hand | a `list` block and `terraform query -generate-config-out=found.tf` | 1.14 |
| `local-exec` to make the cloud do something after a change | an `action` block, when the provider has that action | 1.14 |
| `null_resource` | `terraform_data` | 1.4 |
| tests against a real account | `terraform test` with `mock_provider` | 1.7 |
| an output without a type | `type` on the output | 1.15 |

The table ends at 1.17. When the newest is later, read what it added first: `curl -s https://raw.githubusercontent.com/hashicorp/terraform/v<major.minor>/CHANGELOG.md`.

## A person can inspect it

- Write each resource out, flat. No `for` inside a `for`, no `flatten`, `merge` or `setproduct`, no `dynamic` block, no `condition ? a : b`, and never `var.environment == "prod"`. What differs is a variable. Two plain resources beat one clever one.
- Write the value where it is used. An address range is `"10.0.1.0/24"`, never `cidrsubnet(...)`.
- One file per thing it builds, named after it: `network.tf`, `database.tf`. A file longer than about 150 lines is split.
- A name says what it is for: `google_storage_bucket.invoices`, never `main`, `this` or `bucket1`.
- In a file, a thing comes after the things it needs.
- No layer between the reader and the resources: no Terragrunt, no workspaces, no module around one resource. A module from the registry hides what it builds, so write the resources out. Take one only when writing them out would be far longer, and list for the user what it creates.

## Layout

```
infra/
├─ cloud/                 Terraform: what is rented from the cloud
│  ├─ network.tf
│  ├─ database.tf
│  ├─ storage.tf
│  ├─ permissions.tf
│  ├─ cluster.tf          only with Kubernetes
│  ├─ variables.tf
│  ├─ outputs.tf
│  ├─ terraform.tf        the providers it needs
│  └─ tests/
├─ environments/          Terraform: the values of each environment, and nothing else
│  ├─ dev/main.tf
│  └─ prod/main.tf
└─ k8s/                   only with Kubernetes: what runs inside the cluster
   ├─ argocd/
   ├─ base/
   ├─ dev/
   └─ prod/
```

Only the files the project needs exist. `environments/prod/main.tf` is the whole of production on one screen:

```hcl
terraform {
  required_version = "~> 1.17"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }

  backend "gcs" {
    bucket = "shop-terraform-state"
    prefix = "prod"
  }
}

provider "google" {
  project = "shop-prod"
  region  = "asia-southeast1"

  default_labels = {
    project     = "shop"
    environment = "prod"
  }
}

module "cloud" {
  source = "../../cloud"

  environment   = "prod"
  database_size = "db-perf-optimized-N-2"
  backup_days   = 30
}
```

- Every environment calls the same `cloud`. `diff infra/environments/dev/main.tf infra/environments/prod/main.tf` shows every difference between them.
- An existing project keeps its own layout. Moving it is a refactor of its own, with `moved` blocks and a plan that changes nothing.

## State

- State is remote, locked and encrypted: a `gcs` backend locks by itself, an `s3` backend needs `use_lockfile = true` and `encrypt = true`. Never a local state file, and never state in the repository.
- One state per environment. Production is separate from everything else.
- Never edit state by hand.
- `*.tfplan`, `.terraform/` and `infra/cloud/.terraform.lock.hcl` are in `.gitignore`. A saved plan can hold secrets, and the lock files that count are the ones in each environment.

## Variables and outputs

| The value | Where it goes |
|---|---|
| differs between environments, such as a size or a domain | a variable with a `type` and a `description`, and no default: a missing value must stop the plan |
| is the same everywhere | written where it is used |
| is used in several places | one `local`, named once |
| is secret | never a variable: see "Secrets" |
| is needed by the program, such as an address or a queue name | an output with a `type` and a `description`. It reaches the program as a setting, as `tiger-configuration` says |

- Few variables. One that has the same value in every environment is not a variable.
- A `validation` where a wrong value would build the wrong thing, with a message that says what to do: "Keep at least 7 days of backups."
- A description says what the value changes for a person, not the name again.

## The network

Three zones, each reached only from the one above it:

```
internet
└─ public      the load balancer, and nothing else
   └─ private     the programs: they can call out, nobody can call in
      └─ data        the database: no way to or from the internet
```

- No network when nothing has to live in one.
- Address ranges are written out, do not overlap between environments, and leave room to grow.
- An access rule names who may come in, by their security group or service account, and one port. Never a wide address range.
- The way out is the cloud's managed gateway, one for the region. Traffic to the cloud's own storage stays inside.
- Nobody signs in to a machine from the internet: no open SSH, no bastion. Use the cloud's own signed-in tunnel.

## Secrets

Choose the first that works:

1. **No secret at all.** The program signs in as its own cloud identity, to the database too where the cloud allows it. CI signs in with a short-lived token (OIDC), never a stored key.
2. **The cloud makes and keeps it**, such as `manage_master_user_password` on RDS.
3. **Written without being seen**: an `ephemeral` value into a write-only argument (`password_wo`, `secret_data_wo`), which never reaches the state or the plan.

The program reads it from the cloud's secret store. Nothing secret is in a `.tf` file, a Kubernetes file, a default, an output, the state or git.

Vault only for what the cloud's store cannot do: several clouds, your own servers, or database passwords that live for minutes. It is one more system to run, back up and unseal. A project that already has it keeps it.

## Resources

- Names follow one pattern: project, environment, purpose. Common labels are set once, on the provider.
- `for_each` over a map written out in the same file for several of a kind. Not `count`, which renumbers and rebuilds the rest when one is removed.
- No `depends_on` unless the provider's page for that resource asks for it. Reference the other resource's attribute and let Terraform order them.
- The cloud services a project uses are turned on in code too, such as `google_project_service`.
- No provisioners and no local scripts run from Terraform.
- Everything that holds data gets `prevent_destroy` and the cloud's own deletion protection. Both, because `prevent_destroy` goes away with the block it is written in.

## Safe by default

- One role per program. A permission names its actions and its resources. No `*` for either.
- Nothing is public unless the spec says so: no storage open to the world, no port open to `0.0.0.0/0` except the one public entry the spec names, no cluster control plane open to everyone.
- Encrypted at rest and in transit, wherever the provider offers it. The entry speaks HTTPS only, with a certificate that renews itself.
- Backups, and a time limit on how long logs and old versions are kept, for everything that holds data.
- An alarm only for what someone would act on, and one on the monthly budget.

## Kubernetes

Only when many services need one, as `tiger-system-design` says. Otherwise a managed container service.

- **Terraform builds the cluster, and the files in `k8s/` run what is in it.** Never both in one apply: no `kubernetes_*` or `helm_release` resource in `cloud/`.
- **The cloud runs the machines**: GKE Autopilot, EKS Auto Mode. Private nodes. The newest version the cloud supports, or GKE's `REGULAR` channel.
- **Plain YAML with Kustomize**, which `kubectl` has built in, for our own programs. `base/` has a folder per service. `dev/` and `prod/` hold only their differences: the namespace, the image version, the number of copies. Helm only to install other people's software, with the chart's version pinned.
- **The entry is the Gateway API**, with the cloud's own controller. Never Ingress NGINX: it is retired and gets no more security fixes.
- **Secrets come from the cloud's secret store through External Secrets.** Git holds the name of a secret, never its value.
- **What Terraform makes, the cluster must find.** Use a name you know before it exists: a private DNS name for the database, a bucket or account name that follows the pattern. Write the same name in both places. What only exists afterwards goes from Terraform into the secret store, and External Secrets reads it. Never leave a "fill this in later" text in a file.
- **Every program** has a readiness check, a CPU and memory request, a memory limit, its own service account, an image pinned to a version, and runs without root, without extra rights and with a read-only disk. At least two copies in production. A network policy lets in only who calls it. When nothing says who calls whom, that is a question for the user: never leave the policies out without saying so.

### GitOps with Argo CD

```
CI builds the image, tests it, scans it, and opens a pull request with its version
└─ a person merges it, and Argo CD sees the change
   ├─ dev     applied at once
   └─ prod    waits for a person to press sync
```

- Argo CD runs inside the cluster and reads `infra/k8s/` from git, so its screen shows what runs and what differs. `k8s/argocd/` holds Argo CD itself and one `Application` per environment: dev with `automated` sync, prod without.
- One cluster per environment, each with its own Argo CD.
- The first install is one command, which the user runs. After that Argo CD looks after itself.
- To bring a service to production, change one line: its `newTag` in `k8s/prod/kustomization.yaml`. To go back, revert that commit.
- CI never holds a key to the cluster.
- Terraform stays outside Argo CD. Its plan is read and applied by a person.

## The menu

What a project might need. It is a list to choose from, never a list to build: take a part only when the request needs it, and offer anything else as an idea.

| Part | Google Cloud | AWS | Take it when |
|---|---|---|---|
| state | Cloud Storage | S3 | always |
| running programs | Cloud Run | ECS on Fargate | always, unless there is a cluster |
| images | Artifact Registry | ECR | always |
| database | Cloud SQL, Postgres | RDS, Postgres | data is kept |
| secrets | Secret Manager | Secrets Manager | there is a secret |
| entry, name, certificate | load balancer, Cloud DNS, managed certificate | ALB, Route 53, ACM | people reach it |
| logs, alarms, budget | Cloud Logging and Monitoring, budgets | CloudWatch, Budgets | always |
| files | Cloud Storage | S3 | files are kept |
| fast delivery worldwide | Cloud CDN | CloudFront | people far away load it |
| blocking attacks at the entry | Cloud Armor | WAF | it is public and worth attacking |
| slow work | Pub/Sub or Cloud Tasks | SQS | a request would wait for it |
| work on a schedule | Cloud Scheduler | EventBridge Scheduler | something runs at set times |
| cache | Memorystore | ElastiCache | a measured query is still too slow |
| search | Postgres first | Postgres first, then OpenSearch | Postgres search is measured too slow |
| a second region | a copy there | a copy there | the spec says it must survive losing one |
| training a model | a GPU job on Vertex AI or Batch | a GPU job on SageMaker or Batch | a model is trained. The job stops its machines when it ends |
| data and models | Cloud Storage, with versions | S3, with versions | a model is trained |
| comparing training runs | MLflow | MLflow | many runs are compared |
| serving a model | Cloud Run, then a GPU | a container, then a GPU | a GPU only when measured too slow without |
| a cluster | GKE Autopilot | EKS Auto Mode | many services need one |

With a cluster, start with Argo CD, Kustomize, the Gateway API, External Secrets and the built-in autoscaler. Add these only for their reason:

| Add | When |
|---|---|
| KEDA | copies must follow the length of a queue |
| Prometheus and Grafana | the cloud's own monitoring costs too much, or there are several clouds |
| Argo Rollouts | a new version must reach a few users first |
| Kyverno | several teams write files for the same cluster |
| Velero | data lives inside the cluster |
| cert-manager | the cloud cannot issue the certificate |
| a service mesh, such as Linkerd | traffic between many services must be encrypted and controlled |

## Show the plan

A person approves the plan, so it is shown in plain words. The list comes from the plan, never from memory:

```bash
terraform show -no-color plan.tfplan | grep -E '^  # |^Plan:'
```

What could hurt comes first, then every line of that list:

```
shop · prod · Plan: 2 to add, 1 to change, 0 to destroy.

Destroyed or replaced ... nothing
Open to the internet .... the load balancer, port 443
Holds data .............. the orders database (new), protected from deletion
Costs money ............. the orders database, every hour
Who may do what ......... the backend may read the invoices bucket (new)

+ google_sql_database_instance.orders ... the orders database, private, 30 days of backups
+ google_storage_bucket.invoices ........ invoice files, private, old versions kept 90 days
~ google_compute_backend_service.web .... waits 120 seconds for an answer, was 60
```

- All five lines are always there, with `nothing` when there is nothing. Never state a price you did not look up. `infracost` gives it when the project has it.
- For Kubernetes it is the same, from `kubectl diff -k infra/k8s/prod`.
- End with how to see it themselves: `terraform show plan.tfplan`, and the `diff` of the two environments.
- The plan a person approves is a full one: never with `-target`, `-refresh=false` or `-minimal-refresh`.

## Smells

| The smell | The fix |
|---|---|
| a version written from memory | look it up, then pin it |
| an unpinned provider, chart, image or module | pin it |
| a resource changed in the console | put it in the code, and import it |
| one environment's folder copied to make another | the same `cloud` with different values |
| `var.environment == "prod" ? 3 : 1` | a variable with the value |
| thirty variables with defaults | the value where it is used |
| a module around one resource | the resource itself |
| `count` used for a list of things | `for_each` |
| a permission with `*` | the exact actions on the exact resources |
| a secret in a variables file, a Kubernetes file or the state | the secret store |
| a plan that replaces a database | stop and ask |
| `depends_on` everywhere | references between resources |
| `helm_release` or `kubernetes_manifest` next to the cluster | `infra/k8s/`, applied by Argo CD |
| a cluster for two services | a managed container service |
| a part nobody asked for | leave it out, and offer it |

## After every change

In `infra/`, for the parts that exist:

```bash
terraform fmt -check -recursive
terraform -chdir=cloud init -backend=false && terraform -chdir=cloud test
terraform -chdir=environments/prod init && terraform -chdir=environments/prod validate
terraform -chdir=environments/prod plan -out=plan.tfplan
kubectl kustomize k8s/prod
```

- `terraform test` with `mock_provider` needs no account. Test only what would hurt: private stays private, a bad value is refused.
- Also run the project's linter and security scan when it has them: `tflint`, `trivy config`, `checkov`, `kubeconform`.
- No account on this machine: run `init` with `-backend=false`, then everything but the plan. Say the plan was not run, and give the user the command.

The plan is the verification. In your report, show it as "Show the plan" says, with the summary line. After an apply the user asked for, a second plan must show no changes. Drift, a change made by hand, shows up in the same way: a plan nobody expected.
