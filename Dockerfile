# ---- Stage 1: build ----
# A Node image with npm, only used to build the app. Of this stage, only the
# "build" folder is taken over into the final image (see COPY --from=build below).
FROM node:24-alpine AS build
WORKDIR /app

# First only the package files, then install. Docker caches every step: as long as
# package.json and package-lock.json don't change, this slow step is reused.
COPY package.json package-lock.json ./
RUN npm ci

# Then the source code, built into the "build" folder
COPY . .
RUN npm run build

# ---- Stage 2: the image that actually runs ----
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production

# Only the packages needed at runtime ("dependencies", e.g. fflate), without the build tools.
# --ignore-scripts: skips the "prepare" script, which needs the dev tools.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# The built app, and the starter icons that are copied into data/icons on the first start
COPY --from=build /app/build ./build
COPY starter-icons ./starter-icons

# The data folder (database and icons) belongs to the "node" user that runs the app.
# A new Docker volume mounted here takes over these permissions.
RUN mkdir -p data && chown node:node data

# Don't run as root: if the app ever had a security hole, an attacker would get far fewer rights
USER node

# Settings of the Node server (adapter-node). ORIGIN is set per installation in the stack.
ENV PORT=3000
# Allow larger uploads than the default 512 KB, needed for restoring backups
ENV BODY_SIZE_LIMIT=50M

EXPOSE 3000

# Docker (and Portainer) checks every 30 seconds whether the app still answers: "healthy"
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
    CMD wget -q --spider http://127.0.0.1:3000/ || exit 1

CMD ["node", "build"]
