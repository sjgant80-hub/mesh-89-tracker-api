FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY src/ ./src/
EXPOSE 8089
ENV PORT=8089
CMD ["node", "src/index.js"]
