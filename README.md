# Production Environment Deployment Guide – Frontend Web Application

## Overview

The **Production environment** for the **One-Meristem Web Application (Frontend)** hosts the live customer-facing platform and is designed for **maximum stability, security, and controlled change management**.  
Deployments follow a **strict GitOps model** using **Argo CD**, with **manual synchronization** enforced to ensure operational oversight.

- **CI** ensures only validated, scanned, and approved images are eligible for production
- **CD** updates production-specific Helm and Argo CD manifests
- **Argo CD** deploys changes **only after manual approval**

---

## Technology Stack

- **CI/CD Platform:** GitHub Actions  
- **CD Strategy:** GitOps (Argo CD – Manual Sync)  
- **Container Registry:** Huawei Software Repository for Container (SWR)  
- **Container Orchestration:** Kubernetes (Huawei CCE)  
- **Packaging:** Helm  
- **Web Application:** Frontend Web App routing requests to the Mobile Backend

---

## Continuous Integration (CI)

### Workflow

```text
.github/workflows/Prod_CI_PR.yml
```

Trigger

Pull requests targeting the production branch

Promotion-only changes from staging

## CI Responsibilities

1. Change Validation

Confirms changes originate from a validated staging release

Ensures only approved frontend components are promoted

2. Code Testing & Quality Gates

For each frontend change:

Lint checks

Security audits

Static code analysis

Policy and compliance validations

All reports and artifacts are retained for audit and traceability.

3. Image Validation

Verifies container images already exist in Huawei SWR

Confirms image tags and digests are immutable

Ensures images were previously scanned and approved

---

# Continuous Deployment (CD)

### Workflow
```
.github/workflows/Prod_CD_Push.yml
```

Trigger

Pushes to the prod_env branch

Manual approval enforced via repository or environment protection rules

## CD Responsibilities

This workflow manages controlled deployment of the One-Meristem Web Application to production.

1. Change Detection

Identifies which frontend services are being promoted

2. Helm & Argo CD Values Substitution

Updates production-specific Helm values

Applies immutable image references (tags or digests)

No image builds occur at this stage

3. Source-of-Truth Update

Commits updated production Helm and Argo CD values to Git

Git remains the authoritative source of truth

Deployment with Argo CD (Manual Sync)

Argo CD monitors the production Git repository

Changes are not automatically applied

Operators manually review and trigger synchronization

Rollbacks are performed by reverting Git commits and re-syncing


### End-to-End Flow Summary

Staging-Approved Image

   → Production CI Validation
   → CD (Update Helm & Argo CD Values)
   → Git Repository (Source of Truth)
   → Manual Argo CD Sync
   → Production Kubernetes Cluster


### Production Safeguards

Manual Argo CD synchronization

Environment protection and approval gates

Immutable container images

Full audit trail via Git history

Controlled rollback using Git revert


### Key Benefits

High deployment confidence

Strong governance and compliance alignment

Predictable releases with operational oversight

GitOps-driven rollback and traceability

Stable frontend delivery to end users
