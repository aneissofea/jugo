#!/usr/bin/env bash
set -euo pipefail

# ─── Constants ─────────────────────────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
DIM='\033[2m'
NC='\033[0m'

# Shared state
PROJECT_NAME=""
DEV_PORT=""
SITE_URL=""
SITE_NAME=""
STRAPI_URL=""
MEILI_URL=""
ASSETS_URL=""

# Boilerplate default domains being replaced across config files
DEFAULT_SITE_HOSTS=("nuxt4boilerplate.corn.my" "nuxt4.corn.my")
DEFAULT_STRAPI_HOST="strapi.cms.my"
DEFAULT_MEILI_HOST="meilisearch.cms.my"
DEFAULT_ASSETS_HOST="strapi.assetz.my"
COMPANY_NAME=""
REG_NUMBER=""
COMPANY_EMAIL=""
COMPANY_PHONE=""
COMPANY_ADDRESS=""
LATITUDE=""
LONGITUDE=""
TOKENS_IMPORTED=false
READ_TOKEN_SET=false

# ─── Utility Functions ────────────────────────────────────────────────────────

print_success() { echo -e "  ${GREEN}✔${NC} $1"; }
print_warning() { echo -e "  ${YELLOW}⚠${NC} $1"; }
print_info()    { echo -e "  ${BLUE}ℹ${NC} $1"; }
print_error()   { echo -e "  ${RED}✖${NC} $1"; }

# Section header — lighter than full-width bars
print_section() {
  echo ""
  echo -e "  ${BOLD}$1${NC}"
  echo -e "  ${DIM}$(printf '%.0s─' {1..46})${NC}"
  echo ""
}

# Prompt for input. Plain text prompt with readline support.
prompt() {
  local label="$1"
  local default="${2:-}"
  local prompt_str

  if [ -n "$default" ]; then
    prompt_str="    ${label} (${default}): "
  else
    prompt_str="    ${label}: "
  fi

  local input
  read -er -p "$prompt_str" input < /dev/tty
  if [ -z "$input" ] && [ -n "$default" ]; then
    printf '%s' "$default"
  else
    printf '%s' "$input"
  fi
}

# Yes/no prompt. Returns 0 for yes, 1 for no.
confirm() {
  local label="$1"
  local default="${2:-n}"
  local hint

  if [ "$default" = "y" ]; then hint="Y/n"; else hint="y/N"; fi

  local input
  read -er -p "  ${label} (${hint}): " input < /dev/tty
  input="${input:-$default}"
  input="$(echo "$input" | tr '[:upper:]' '[:lower:]')"

  [ "$input" = "y" ] || [ "$input" = "yes" ]
}

# "Looks good?" with input flush
looks_good() {
  read -r -t 0.1 -n 10000 < /dev/tty 2>/dev/null || true
  echo ""
  confirm "Looks good?" "y"
}

validate_kebab_case() {
  [[ "$1" =~ ^[a-z0-9][a-z0-9-]*$ ]]
}

# Deterministic dev port from the project name: same name -> same port on
# every machine (range 3100-3999, keeping 3000 free as the generic default).
port_from_name() {
  local hash
  hash=$(printf '%s' "$1" | cksum | cut -d' ' -f1)
  echo $((3100 + hash % 900))
}

validate_port() {
  [[ "$1" =~ ^[0-9]+$ ]] && [ "$1" -ge 1024 ] && [ "$1" -le 65535 ]
}

validate_url() {
  [[ "$1" =~ ^https?://[a-zA-Z0-9.-]+ ]]
}

# Extract bare hostname from a URL (for CSP entries): https://a.b/x -> a.b
url_host() {
  printf '%s' "$1" | sed -E 's|^https?://||; s|[/:].*$||'
}

prompt_url() {
  local label="$1" default="$2" value
  while true; do
    value=$(prompt "$label" "$default")
    if validate_url "$value"; then
      printf '%s' "${value%/}"
      return
    fi
    print_error "Must be a full URL starting with http(s)://" >&2
  done
}

escape_json() {
  local str="$1"
  str="${str//\\/\\\\}"
  str="${str//\"/\\\"}"
  printf '%s' "$str"
}

sed_inplace() {
  if [[ "$OSTYPE" == darwin* ]]; then
    sed -i '' "$@"
  else
    sed -i "$@"
  fi
}

get_current_pkg_name() {
  grep -o '"name": "[^"]*"' "$PROJECT_ROOT/package.json" | head -1 | sed 's/"name": "//;s/"//'
}

# ─── Trap ──────────────────────────────────────────────────────────────────────

cleanup() {
  echo ""
  print_warning "Setup interrupted. Partial changes may have been made."
  exit 1
}
trap cleanup INT TERM

# ─── Step 1: Project Info ──────────────────────────────────────────────────────

step_project_info() {
  while true; do
    print_section "Step 1 of 4 — Project"

    while true; do
      PROJECT_NAME=$(prompt "Project name" "my-project")
      if [ -z "$PROJECT_NAME" ]; then
        print_error "Required."; continue
      fi
      if ! validate_kebab_case "$PROJECT_NAME"; then
        print_error "Use lowercase letters, numbers, hyphens. e.g. my-project"; continue
      fi
      break
    done

    SITE_URL=$(prompt_url "Site URL" "https://www.example.com")
    SITE_NAME=$(prompt "Site name" "${PROJECT_NAME//-/ }")

    while true; do
      DEV_PORT=$(prompt "Dev port" "$(port_from_name "$PROJECT_NAME")")
      if validate_port "$DEV_PORT"; then break; fi
      print_error "Port must be a number between 1024 and 65535."
    done

    # Review
    echo ""
    echo -e "    ${DIM}Project:${NC}   ${BOLD}${PROJECT_NAME}${NC}"
    echo -e "    ${DIM}URL:${NC}       ${SITE_URL}"
    echo -e "    ${DIM}Name:${NC}      ${SITE_NAME}"
    echo -e "    ${DIM}Dev port:${NC}  http://localhost:${DEV_PORT}"

    if looks_good; then break; fi
  done

  echo ""

  # Apply
  local current_name
  current_name=$(get_current_pkg_name)
  sed_inplace "s|\"name\": \"${current_name}\"|\"name\": \"${PROJECT_NAME}\"|" "$PROJECT_ROOT/package.json"
  cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
  sed_inplace "s|^NUXT_PUBLIC_SITE_URL=.*|NUXT_PUBLIC_SITE_URL=${SITE_URL}|" "$PROJECT_ROOT/.env"
  sed_inplace "s|^NUXT_PUBLIC_SITE_NAME=.*|NUXT_PUBLIC_SITE_NAME=\"${SITE_NAME}\"|" "$PROJECT_ROOT/.env"
  sed_inplace "s|^NUXT_DEV_PORT=.*|NUXT_DEV_PORT=${DEV_PORT}|" "$PROJECT_ROOT/.env"

  print_success "package.json and .env updated"

  # Update home.json SEO
  local j_site_name
  j_site_name=$(escape_json "$SITE_NAME")
  sed_inplace "s|\"metaTitle\": \"[^\"]*\"|\"metaTitle\": \"Home - ${j_site_name}\"|" \
    "$PROJECT_ROOT/content/pages/home.json"
  sed_inplace "s|\"metaDescription\": \"[^\"]*\"|\"metaDescription\": \"Welcome to ${j_site_name}\"|" \
    "$PROJECT_ROOT/content/pages/home.json"
  print_success "home.json SEO updated"
}

# ─── Step 2: Company Info ──────────────────────────────────────────────────────

step_company_info() {
  while true; do
    print_section "Step 2 of 4 — Company"

    print_info "Press Enter to use the default value shown in parentheses."
    echo ""

    COMPANY_NAME=$(prompt "Company name" "Orangesoft Sdn Bhd")
    REG_NUMBER=$(prompt "Registration no." "200701012044 (770049-P)")
    COMPANY_EMAIL=$(prompt "Email" "sales@os.my")
    COMPANY_PHONE=$(prompt "Phone" "+603-7890 3113")

    echo ""
    echo -e "    ${DIM}Address:${NC}"
    local addr_street addr_city addr_state addr_postcode addr_country
    addr_street=$(prompt "  Street" "SS-19-10, Stellar Suites, Jalan Puteri 4/7")
    addr_city=$(prompt "  City" "Bandar Puteri, Puchong")
    addr_state=$(prompt "  State" "Selangor")
    addr_postcode=$(prompt "  Postcode" "47100")
    addr_country=$(prompt "  Country" "Malaysia")

    # Build HTML address
    COMPANY_ADDRESS=""
    local parts=()
    [ -n "$addr_street" ] && parts+=("$addr_street")
    [ -n "$addr_city" ] && parts+=("$addr_city")
    local state_post=""
    [ -n "$addr_state" ] && state_post="$addr_state"
    [ -n "$addr_postcode" ] && state_post="${state_post:+$state_post }$addr_postcode"
    [ -n "$state_post" ] && parts+=("$state_post")
    [ -n "$addr_country" ] && parts+=("$addr_country")

    if [ ${#parts[@]} -gt 0 ]; then
      COMPANY_ADDRESS="<p>"
      for i in "${!parts[@]}"; do
        [ "$i" -gt 0 ] && COMPANY_ADDRESS="${COMPANY_ADDRESS}<br>"
        COMPANY_ADDRESS="${COMPANY_ADDRESS}${parts[$i]}"
      done
      COMPANY_ADDRESS="${COMPANY_ADDRESS}</p>"
    fi

    echo ""
    echo -e "    ${DIM}Map coordinates:${NC}"
    LATITUDE=$(prompt "  Latitude" "3.017778")
    LONGITUDE=$(prompt "  Longitude" "101.613917")

    # Review
    echo ""
    echo -e "    ${DIM}Company:${NC}   ${BOLD}${COMPANY_NAME:-—}${NC}"
    echo -e "    ${DIM}Reg no:${NC}    ${REG_NUMBER:-—}"
    echo -e "    ${DIM}Email:${NC}     ${COMPANY_EMAIL:-—}"
    echo -e "    ${DIM}Phone:${NC}     ${COMPANY_PHONE:-—}"
    echo -e "    ${DIM}Address:${NC}   ${COMPANY_ADDRESS:-—}"
    echo -e "    ${DIM}Coords:${NC}    ${LATITUDE:-—}, ${LONGITUDE:-—}"

    if looks_good; then break; fi
  done

  echo ""

  # Apply
  local j_company_name j_reg_number j_email j_phone j_address j_lat j_lng
  j_company_name=$(escape_json "$COMPANY_NAME")
  j_reg_number=$(escape_json "$REG_NUMBER")
  j_email=$(escape_json "$COMPANY_EMAIL")
  j_phone=$(escape_json "$COMPANY_PHONE")
  j_address=$(escape_json "$COMPANY_ADDRESS")
  j_lat=$(escape_json "$LATITUDE")
  j_lng=$(escape_json "$LONGITUDE")

  cat > "$PROJECT_ROOT/content/site-constants/constants.json" << CONSTANTS_EOF
{
  "companyName": "${j_company_name}",
  "companyRegistrationNumber": "${j_reg_number}",
  "email": "${j_email}",
  "phone": "${j_phone}",
  "fax": "",
  "address": "${j_address}",
  "latitude": "${j_lat}",
  "longitude": "${j_lng}",
  "social_media_links": [
    {
      "label": "Facebook",
      "url": "",
      "icon": { "url": "" },
      "iconClass": "pi pi-facebook"
    },
    {
      "label": "Twitter",
      "url": "",
      "icon": { "url": "" },
      "iconClass": "pi pi-twitter"
    },
    {
      "label": "Instagram",
      "url": "",
      "icon": { "url": "" },
      "iconClass": "pi pi-instagram"
    },
    {
      "label": "LinkedIn",
      "url": "",
      "icon": { "url": "" },
      "iconClass": "pi pi-linkedin"
    }
  ],
  "opening_hours": [
    { "dayOfWeek": "Monday", "opens": "09:00", "closes": "18:00" },
    { "dayOfWeek": "Tuesday", "opens": "09:00", "closes": "18:00" },
    { "dayOfWeek": "Wednesday", "opens": "09:00", "closes": "18:00" },
    { "dayOfWeek": "Thursday", "opens": "09:00", "closes": "18:00" },
    { "dayOfWeek": "Friday", "opens": "09:00", "closes": "18:00" }
  ]
}
CONSTANTS_EOF

  print_success "constants.json updated"
}

# ─── Step 3: Service URLs ──────────────────────────────────────────────────────

step_services_info() {
  while true; do
    print_section "Step 3 of 4 — Services"

    print_info "These URLs are written to .env, the CSP allowlist in vercel.json,"
    print_info "and robots.txt. Press Enter to keep a default and update it later"
    print_info "(defaults are the shared org infrastructure)."
    echo ""

    STRAPI_URL=$(prompt_url "Strapi CMS URL" "https://${DEFAULT_STRAPI_HOST}")
    MEILI_URL=$(prompt_url "Meilisearch URL" "https://${DEFAULT_MEILI_HOST}")
    ASSETS_URL=$(prompt_url "Assets/CDN URL (R2 custom domain)" "https://${DEFAULT_ASSETS_HOST}")

    # Review
    echo ""
    echo -e "    ${DIM}Strapi:${NC}       ${STRAPI_URL}"
    echo -e "    ${DIM}Meilisearch:${NC}  ${MEILI_URL}"
    echo -e "    ${DIM}Assets/CDN:${NC}   ${ASSETS_URL}"

    if looks_good; then break; fi
  done

  echo ""

  # Apply — .env
  sed_inplace "s|^NUXT_PUBLIC_API_DOMAIN=.*|NUXT_PUBLIC_API_DOMAIN=${STRAPI_URL}|" "$PROJECT_ROOT/.env"
  sed_inplace "s|^NUXT_PUBLIC_MEILISEARCH_HOST=.*|NUXT_PUBLIC_MEILISEARCH_HOST=${MEILI_URL}|" "$PROJECT_ROOT/.env"
  print_success ".env service URLs updated"

  # Strapi read-only API token. Strapi's Public role grants nothing, so a
  # strapi-mode site cannot read content (or build) without one. Asked here,
  # once the CMS URL is known; hidden input, never echoed in the review.
  echo ""
  print_info "${BOLD}Strapi read-only API token${NC} — REQUIRED before switching to strapi mode."
  print_info "Strapi's Public role is closed, so the site reads content with this token."
  echo -e "    ${DIM}1${NC}  ${STRAPI_URL}/admin → Settings → API Tokens → Create new API Token"
  echo -e "    ${DIM}2${NC}  Type ${BOLD}Read-only${NC} (or Custom: find/findOne only), duration ${BOLD}Unlimited${NC}"
  echo -e "    ${DIM}3${NC}  Paste it below — and set it in Vercel as NUXT_API_READ_TOKEN"
  echo ""
  local read_token
  read -ers -p "    Read-only token (Enter to skip for now): " read_token < /dev/tty
  echo ""
  if [ -n "$read_token" ]; then
    if grep -q '^NUXT_API_READ_TOKEN=' "$PROJECT_ROOT/.env"; then
      sed_inplace "s|^NUXT_API_READ_TOKEN=.*|NUXT_API_READ_TOKEN=${read_token}|" "$PROJECT_ROOT/.env"
    else
      printf '\nNUXT_API_READ_TOKEN=%s\n' "$read_token" >> "$PROJECT_ROOT/.env"
    fi
    READ_TOKEN_SET=true
    print_success ".env read-only token saved"
  else
    print_warning "Skipped — NUXT_API_READ_TOKEN is still a to-do (see Next steps)"
  fi

  # Apply — vercel.json CSP allowlist + CORS origin (hostname replacements)
  local site_host
  site_host=$(url_host "$SITE_URL")
  sed_inplace "s|${DEFAULT_STRAPI_HOST}|$(url_host "$STRAPI_URL")|g" "$PROJECT_ROOT/vercel.json"
  sed_inplace "s|${DEFAULT_MEILI_HOST}|$(url_host "$MEILI_URL")|g" "$PROJECT_ROOT/vercel.json"
  sed_inplace "s|${DEFAULT_ASSETS_HOST}|$(url_host "$ASSETS_URL")|g" "$PROJECT_ROOT/vercel.json"
  for default_host in "${DEFAULT_SITE_HOSTS[@]}"; do
    sed_inplace "s|${default_host}|${site_host}|g" "$PROJECT_ROOT/vercel.json"
  done
  print_success "vercel.json CSP/CORS domains updated"

  # Apply — robots.txt Host + Sitemap
  for default_host in "${DEFAULT_SITE_HOSTS[@]}"; do
    sed_inplace "s|https://${default_host}|${SITE_URL}|g" "$PROJECT_ROOT/public/robots.txt"
  done
  print_success "robots.txt updated"
}

# ─── Step 4: Design Tokens ────────────────────────────────────────────────────

show_token_instructions() {
  echo ""
  echo -e "    ${BOLD}How to export design tokens from Figma:${NC}"
  echo ""
  echo -e "    ${DIM}1.${NC} In Figma, open the Variables panel"
  echo -e "    ${DIM}2.${NC} Export each collection as JSON:"
  echo -e "       ${DIM}•${NC} Primitive colors  ${DIM}(palette scales 50–950)${NC}"
  echo -e "       ${DIM}•${NC} Semantic colors   ${DIM}(text, buttons, borders)${NC}"
  echo -e "       ${DIM}•${NC} Typography        ${DIM}(desktop + mobile sizes)${NC}"
  echo -e "    ${DIM}3.${NC} Place exported files in ${CYAN}design-tokens/${NC}"
  echo ""
  echo -e "    ${DIM}File types and PrimeVue palette mapping are auto-detected.${NC}"
}

has_token_files() {
  local found
  found=$(find "$PROJECT_ROOT/design-tokens" -name "*.json" ! -name "config.json" 2>/dev/null | head -1)
  [ -n "$found" ]
}

run_token_import() {
  if [ ! -d "$PROJECT_ROOT/node_modules" ]; then
    print_info "Installing dependencies first..."
    cd "$PROJECT_ROOT" && npm install
    echo ""
  fi

  print_info "Importing tokens..."
  echo ""
  if cd "$PROJECT_ROOT" && npm run import-tokens; then
    echo ""
    TOKENS_IMPORTED=true
    print_success "Design tokens imported"
    return 0
  else
    echo ""
    TOKENS_IMPORTED=false
    print_warning "Token import failed. Check the error above."
    return 1
  fi
}

step_design_tokens() {
  print_section "Step 4 of 4 — Design Tokens"

  # Auto-detect token files
  if has_token_files; then
    print_info "Token files detected in design-tokens/"
    echo ""
    run_token_import
    return
  fi

  # No files found — show instructions and loop until successful
  print_warning "No token files found in design-tokens/"
  show_token_instructions

  while true; do
    echo ""
    echo -en "  Press ${BOLD}Enter${NC} when files are ready, or ${BOLD}s${NC} to skip: "
    local input
    read -er input < /dev/tty
    input="$(echo "$input" | tr '[:upper:]' '[:lower:]')"

    if [ "$input" = "s" ] || [ "$input" = "skip" ]; then
      TOKENS_IMPORTED=false
      echo ""
      print_info "Skipped. Re-run this script or ${CYAN}npm run import-tokens${NC} when ready."
      return
    fi

    echo ""

    if has_token_files; then
      if run_token_import; then
        return
      fi
      # Import failed — show instructions again
      show_token_instructions
    else
      print_warning "Still no token files found in design-tokens/"
      show_token_instructions
    fi
  done
}


# ─── Finalize ──────────────────────────────────────────────────────────────────

finalize() {
  echo ""
  echo ""
  echo -e "  ${GREEN}${BOLD}Setup complete!${NC}"
  echo -e "  ${DIM}$(printf '%.0s─' {1..46})${NC}"
  echo ""
  echo -e "    ${DIM}Project${NC}    ${BOLD}${PROJECT_NAME}${NC}"
  echo -e "    ${DIM}URL${NC}        ${SITE_URL}"
  echo -e "    ${DIM}Dev${NC}        http://localhost:${DEV_PORT}"
  echo -e "    ${DIM}CMS${NC}        ${STRAPI_URL}"
  [ -n "$COMPANY_NAME" ] && echo -e "    ${DIM}Company${NC}    ${COMPANY_NAME}"

  if [ "$TOKENS_IMPORTED" = true ]; then
    echo -e "    ${DIM}Tokens${NC}     ${GREEN}imported${NC}"
  else
    echo -e "    ${DIM}Tokens${NC}     ${YELLOW}pending${NC}"
  fi

  if [ "$READ_TOKEN_SET" = true ]; then
    echo -e "    ${DIM}Read token${NC} ${GREEN}set in .env${NC}"
  else
    echo -e "    ${DIM}Read token${NC} ${RED}missing — required for strapi mode${NC}"
  fi



  echo ""
  echo -e "  ${BOLD}Next steps:${NC}"
  echo ""
  echo -e "    ${DIM}1${NC}  Social media URLs     ${DIM}→${NC} ${CYAN}content/site-constants/constants.json${NC}"
  echo -e "    ${DIM}2${NC}  Menu links             ${DIM}→${NC} ${CYAN}content/header-main-menu/menu.json${NC}"

  local step=3
  if [ "$TOKENS_IMPORTED" = false ]; then
    echo -e "    ${DIM}${step}${NC}  Import design tokens  ${DIM}→${NC} ${CYAN}npm run import-tokens${NC}"
    step=$((step + 1))
  fi
  if [ "$READ_TOKEN_SET" = false ]; then
    echo -e "    ${DIM}${step}${NC}  ${RED}Strapi read-only token${NC} ${DIM}→${NC} ${CYAN}NUXT_API_READ_TOKEN${NC} in .env + Vercel ${DIM}(Strapi admin → Settings → API Tokens)${NC}"
  fi

  echo ""
  echo -e "  ${BOLD}Vercel dashboard env vars${NC} ${DIM}(Settings > Environment Variables —"
  echo -e "  the only setup this wizard cannot reach; copy-paste and fill the blanks):${NC}"
  echo ""
  cat << ENV_CHECKLIST
    NUXT_PUBLIC_SITE_MODE=preview          # or production for the prod project
    NUXT_PUBLIC_CONTENT_SOURCE=content     # or strapi after migration
    NUXT_PUBLIC_SITE_URL=${SITE_URL}
    NUXT_PUBLIC_SITE_NAME="${SITE_NAME}"
    NUXT_PUBLIC_API_DOMAIN=${STRAPI_URL}
    NUXT_API_READ_TOKEN=                   # Strapi read-only token (REQUIRED in strapi mode)
    NUXT_PUBLIC_API_FORM_TOKEN=            # Strapi token for contact form
    NUXT_PUBLIC_MEILISEARCH_HOST=${MEILI_URL}
    NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY=    # from Strapi admin > Search Sync
    NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX=  # from Strapi admin > Search Sync
    NUXT_PUBLIC_RECAPTCHA_SITE_KEY=
    NUXT_PUBLIC_GOOGLE_MAPS_API_KEY=
    NUXT_BASIC_AUTH_USER=                  # preview protection
    NUXT_BASIC_AUTH_PASS=
    GOOGLE_ANALYTICS_ID=                   # production only
ENV_CHECKLIST
  echo ""
  echo -e "  ${BOLD}Start developing:${NC}  ${CYAN}npm run dev${NC}"
  echo ""
}

# ─── Non-interactive guard ─────────────────────────────────────────────────────
# Coding agents and CI shells have no controlling terminal, so the prompts
# below (which read from /dev/tty) would abort and take `npm install` down
# with them. Exit cleanly with instructions instead.

require_tty() {
  if [ -t 0 ] && [ -r /dev/tty ] && ( : < /dev/tty ) 2>/dev/null; then
    return 0
  fi

  cat << 'NO_TTY'

  Nuxt 4 Boilerplate — setup wizard skipped (no interactive terminal).

  Dependencies are installed and this clone is ready to use. This repository
  IS the project template: do not scaffold a new Nuxt project, and do not
  copy files out of it into another project. Read AGENTS.md and CLAUDE.md.

  To finish setup, do ONE of the following:

    1. Run the wizard in a real terminal:     npm run init-project
    2. Or configure manually:                 cp .env.example .env
       then fill NUXT_PUBLIC_SITE_URL, NUXT_PUBLIC_SITE_NAME, NUXT_DEV_PORT,
       and edit content/site-constants/constants.json.
       Set NUXT_API_READ_TOKEN (Strapi read-only API token) — required
       before the site can use NUXT_PUBLIC_CONTENT_SOURCE=strapi.

  Start developing afterwards with:           npm run dev

NO_TTY
  exit 0
}

# ─── Main ──────────────────────────────────────────────────────────────────────

main() {
  require_tty
  clear

  echo ""
  echo -e "  ${BOLD}${CYAN}Nuxt 4 Boilerplate${NC}"
  echo -e "  ${DIM}Project setup wizard${NC}"

  step_project_info
  step_company_info
  step_services_info
  step_design_tokens
  finalize
}

main "$@"
