# Profile Repository Setup Checklist

This repository powers your GitHub profile README at `https://github.com/vishnuN7`.

## 1. Push to GitHub (`vishnuN7/vishnuN7`)

Make sure the repository is **Public** and named exactly `vishnuN7`, then initialize and push:

```bash
git init
git branch -M main
git add .
git commit -m "feat: add dynamic GitHub profile README and automation workflows"
git remote add origin https://github.com/vishnuN7/vishnuN7.git
git push -u origin main
```

## 2. Enable Workflow Write Permissions

Both GitHub Actions workflows need permission to commit/push updates:

1. Open **Settings → Actions → General** in your `vishnuN7/vishnuN7` repository.
2. Under **Workflow permissions**, select **Read and write permissions**.
3. Click **Save**.

## 3. Trigger the Workflows Once

1. Go to the **Actions** tab.
2. Run **Generate Contribution Snake** (`workflow_dispatch`) — this creates the `output` branch containing both light and dark snake SVGs.
3. Run **Update Profile Activity & Quote** (`workflow_dispatch`) — this populates your live **Recent GitHub Activity** and sync timestamp.

## 4. Optional Customizations

- **Project Live Links**: In [README.md](./README.md), wrap the titles of **CLNM**, **MediSync**, and **Doctor Appointment Booking System** in links (`<a href="https://...">...</a>`) pointing to your live deployments or GitHub repos.
- **GitHub Handle Check**: Your resume lists `github.com/vishnunishad`, while this profile repo is `vishnuN7/vishnuN7`. Keep all badge/stats URLs aligned with your active handle (`vishnuN7`).
