# Development Environment Deployment Guide – Frontend Web Application

## Overview

The **Development (Dev) environment** for the **Frontend Web Application** is designed for rapid iteration, validation, and testing of UI changes.  
This environment runs on a **Huawei ECS virtual machine** and uses **Docker Compose** for service orchestration, with **Nginx** handling HTTPS traffic.
 
Deployments are handled directly on the ECS host to enable faster feedback and simpler debugging.

---

## Technology Stack

- **CI/CD Platform:** GitHub Actions  
- **Deployment Target:** Huawei ECS (Virtual Machine)  
- **Container Runtime:** Docker  
- **Service Orchestration:** Docker Compose  
- **Web Server / Reverse Proxy:** Nginx (HTTPS enabled)  
- **Build Tooling:** Dockerfile-based image builds  
- **Application Type:** Frontend Web Application

---

## Continuous Integration (CI)

### Workflow

```text
.github/workflows/webapp_ci_test.yml
```

Trigger
Pull requests or pushes to the development branch

### CI Responsibilities
1. Change Detection
Detects which frontend components or services were modified
Ensures pipeline execution is limited to affected parts only

2. Code Testing & Validation
For detected changes, the pipeline performs:
Code quality checks
Linting and formatting validations
Framework-specific tests (where applicable)
Test results and logs are published as workflow artifacts for review.

---

# Continuous Deployment (CD)

Workflow
```
.github/workflows/webapp_cd_push.yml.yml
```

Trigger
Pushes to the development branch

CD Responsibilities

This workflow automates deployment of the frontend web application to the development environment hosted on Huawei ECS.

1. Change Detection
Identifies which frontend services or components were modified
Determines which containers require rebuilding

2. Build & Deployment on ECS
Establishes a secure connection to the Huawei ECS server
Builds Docker images using the application Dockerfile
Deploys and updates services using docker-compose.yml
Restarts only the affected containers to minimize downtime

3. Nginx & HTTPS Configuration
Nginx runs as a Docker container within the Docker Compose setup
Acts as a reverse proxy to the frontend application
Terminates HTTPS traffic using configured SSL certificates
Routes requests to the appropriate frontend service containers

Deployment Flow Summary
Code Change
   → CI (Detect Changes, Run Tests)
   → CD (Detect Changes, Build Images on ECS)
   → Docker Compose Deployment
   → Nginx (HTTPS)
   → Frontend Web Application (Dev Environment)

Key Characteristics of the Dev Frontend Environment

Fast feedback loop for frontend development
Simple and flexible infrastructure
HTTPS-enabled access via Nginx
Easy container-level debugging on ECS
No Kubernetes or GitOps overhead
