#!/bin/bash
# Builds a Hostinger-ready folder: deploy/public_html (upload its CONTENTS to public_html)
set -e; cd "$(dirname "$0")"
(cd frontend && npm install --silent && npm run build)
rm -rf deploy && mkdir -p deploy/public_html
cp -r frontend/dist/. deploy/public_html/   # includes .htaccess, robots.txt, sitemap.xml
cp -r backend/api deploy/public_html/api
mkdir -p deploy/public_html/data && cp backend/data/products.json backend/data/.htaccess deploy/public_html/data/
sed -i "s#/../data/#/../data/#" deploy/public_html/api/*.php
echo "Done -> deploy/public_html"
