# Kubernetes

Only when many services need one, as `tiger-system-design` says. Otherwise a managed container service.

- **Terraform builds the cluster, and the files in `k8s/` run what is in it.** Never both in one apply: no `kubernetes_*` or `helm_release` resource in `cloud/`.
- **The cloud runs the machines**: GKE Autopilot, EKS Auto Mode. Private nodes. The newest version the cloud supports, or GKE's `REGULAR` channel.
- **Plain YAML with Kustomize**, which `kubectl` has built in, for our own programs. `base/` has a folder per service. `dev/` and `prod/` hold only their differences: the namespace, the image version, the number of copies. Helm only to install other people's software, with the chart's version pinned.
- **The entry is the Gateway API**, with the cloud's own controller. Never Ingress NGINX: it is retired and gets no more security fixes.
- **Secrets come from the cloud's secret store through External Secrets.** Git holds the name of a secret, never its value.
- **What Terraform makes, the cluster must find.** Use a name you know before it exists: a private DNS name for the database, a bucket or account name that follows the pattern. Write the same name in both places. What only exists afterwards goes from Terraform into the secret store, and External Secrets reads it. Never leave a "fill this in later" text in a file.
- **Every program** has a readiness check, a CPU and memory request, a memory limit, its own service account, an image pinned to a version, and runs without root, without extra rights and with a read-only disk. At least two copies in production. A network policy lets in only who calls it. When nothing says who calls whom, that is a question for the user: never leave the policies out without saying so.

## GitOps with Argo CD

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
