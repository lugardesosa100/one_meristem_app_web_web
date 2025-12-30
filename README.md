# Staging Environment Deployment Guide – Frontend Web Application

## Overview

The **Staging environment** for the **One-Meristem Web Application (Frontend)** is designed to validate UI changes and integration with the **mobile backend services** in a production-like setup before release.  
This environment follows a **GitOps-based deployment model** using **Argo CD**, with a clear separation between **Continuous Integration (CI)** and **Continuous Deployment (CD)** workflows.

- **CI** builds, tests, scans, and publishes frontend container images
- **CD** updates Helm and Argo CD manifests
- **Argo CD** deploys changes declaratively using Git as the single source of truth

---

## Technology Stack

- **CI/CD Platform:** GitHub Actions  
- **CD Strategy:** GitOps (Argo CD)  
- **Container Registry:** Huawei Software Repository for Container (SWR)  
- **Container Orchestration:** Kubernetes (Huawei CCE)  
- **Packaging:** Helm  
- **Web Application:** Frontend Web App routing requests to the Mobile Backend

---

## Continuous Integration (CI)

### Workflow

```text
.github/workflows/Stag_CI_PR.yml
```
Trigger
Pull requests targeting the staging branch

## CI Responsibilities

1. Change Detection

Detects changes in frontend services or components

Ensures only modified services are processed

2. Code Testing & Quality Gates

For each changed component, the pipeline performs:

Lint checks

Security audits

Static code analysis (e.g., SpotBugs where applicable)

Other configured validations

Generated reports are uploaded as workflow artifacts for visibility and traceability.

3. Build Stage

Builds Docker images using the application Dockerfile

Uses standardized build scripts for consistency

Produces versioned container images

4. Image Security Scan
   
Scans built images for vulnerabilities

Ensures only compliant images proceed to deployment

6. Image Tagging & Push

Tags validated images

Pushes images to Huawei SWR

Images become available for deployment via Argo CD

---

# Continuous Deployment (CD)

### Workflow
```
.github/workflows/STAG_CD_Push.yml
```

Trigger
Pushes to the stag_env branch

## CD Responsibilities

This workflow automates the continuous deployment process for the One-Meristem Web Application to the staging environment.

It performs the following actions:

1. Change Detection

Identifies which frontend services have updated container images

2. Helm & Argo CD Values Substitution

Substitutes environment-specific variables

Updates Helm values (e.g., image tags, ingress configuration)

Applies changes only to affected services

3. Source-of-Truth Update

Commits updated Helm and Argo CD values back to the Git repository

Git remains the single source of truth for deployments

Deployment with Argo CD

Argo CD continuously monitors the Git repository

Updates to Helm and Argo CD values trigger reconciliation

Applications are deployed declaratively to the staging Kubernetes cluster

Auto-sync behavior follows staging policies

End-to-End Flow Summary
Pull Request
   → CI (Detect Changes, Test, Build, Scan, Push Image)
   → CD (Update Helm & Argo CD Values)
   → Git Repository (Source of Truth)
   → Argo CD Sync
   → Staging Kubernetes Cluster

Key Benefits

GitOps-driven frontend deployments

Consistent and repeatable staging releases

Secure image build and promotion process

Clear audit trail from code change to deployment

Reliable integration testing with mobile backend services
