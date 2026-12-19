FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 8000

CMD ["sh", "-c", "npm run prisma:deploy && npm start"]
