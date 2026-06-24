#!/bin/bash
# ============================================================
# EMS - One-Click Deployment Setup Script
# Run this after extracting the ZIP to automate GitHub push
# ============================================================

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  EMS Production Deployment Setup                             ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  This script will:                                             ║"
echo "║  1. Initialize git repository                                  ║"
echo "║  2. Commit all files                                           ║"
echo "║  3. Push to your GitHub repository                             ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install git first:"
    echo "   https://git-scm.com/downloads"
    exit 1
fi

# Check if GitHub CLI is installed (optional but helpful)
if command -v gh &> /dev/null; then
    echo "✅ GitHub CLI (gh) found"
    HAS_GH=true
else
    echo "⚠️  GitHub CLI not found. Install it for easier repo creation:"
    echo "   https://cli.github.com/"
    HAS_GH=false
fi

echo ""
read -p "Enter your GitHub username: " GITHUB_USER
read -p "Enter your desired repository name [employee-management-system]: " REPO_NAME
REPO_NAME=${REPO_NAME:-employee-management-system}
read -p "Make repository public or private? [public/private]: " REPO_VISIBILITY
REPO_VISIBILITY=${REPO_VISIBILITY:-public}

REPO_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"

echo ""
echo "📦 Setting up repository..."

# Initialize git if not already done
if [ ! -d .git ]; then
    git init
    git branch -M main
fi

# Add all files
git add .

# Commit
git commit -m "EMS production-ready v1.0.0

- Fixed hardcoded API URL (dynamic local/production)
- Fixed broken CSS path in edit-employee.html
- Removed debug password logging from AuthService
- Fixed CORS security configuration
- Removed duplicate DTOs
- Added @NoArgsConstructor to LoginRequest
- Added DEPLOYMENT_GUIDE.md
- Added server.js for local testing without Java
- Added platform config files (render.yaml, vercel.json, railway.toml)"

# Add remote
git remote remove origin 2>/dev/null
git remote add origin ${REPO_URL}

# Create repo with gh CLI if available
if [ "$HAS_GH" = true ]; then
    echo ""
    echo "🔧 Creating GitHub repository via CLI..."
    gh repo create ${REPO_NAME} --${REPO_VISIBILITY} --source=. --remote=origin --push
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ SUCCESS! Repository pushed to: ${REPO_URL}"
        echo ""
        echo "═══════════════════════════════════════════════════════════════"
        echo "  NEXT STEPS:                                                    "
        echo "═══════════════════════════════════════════════════════════════"
        echo ""
        echo "  🌐 RENDER (Backend):"
        echo "     1. Go to https://render.com"
        echo "     2. New + → Web Service → Connect ${REPO_NAME}"
        echo "     3. Set Root Directory: backend"
        echo "     4. Build: mvn clean package -DskipTests"
        echo "     5. Start: java -jar target/employee-management-system-1.0.0.jar"
        echo "     6. Add env vars (see DEPLOYMENT_GUIDE.md)"
        echo ""
        echo "  🌐 VERCEL (Frontend):"
        echo "     1. Go to https://vercel.com"
        echo "     2. Add New Project → Import ${REPO_NAME}"
        echo "     3. Set Root Directory: frontend"
        echo "     4. Framework: Other (static)"
        echo "     5. Deploy!"
        echo ""
        echo "  🌐 RAILWAY (Database + Backend):"
        echo "     1. Go to https://railway.app"
        echo "     2. New Project → Deploy from GitHub repo"
        echo "     3. Add MySQL database from dashboard"
        echo "     4. Set env vars (see DEPLOYMENT_GUIDE.md)"
        echo ""
        echo "═══════════════════════════════════════════════════════════════"
        exit 0
    fi
fi

# Manual push fallback
echo ""
echo "📤 Pushing to GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ SUCCESS! Repository pushed to: ${REPO_URL}"
else
    echo ""
    echo "❌ Push failed. Please check:"
    echo "   1. You have created the repository on GitHub: ${REPO_URL}"
    echo "   2. You have set up your git credentials (git config user.email/user.name)"
    echo "   3. You have authentication set up (SSH key or PAT token)"
    echo ""
    echo "   To create the repo manually:"
    echo "   https://github.com/new?name=${REPO_NAME}"
    echo ""
    echo "   Then run: git push -u origin main"
fi
