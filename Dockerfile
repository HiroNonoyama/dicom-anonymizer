FROM node:25-alpine

WORKDIR /app

RUN yarn set version 3.5.0

COPY package.json yarn.lock .yarnrc.yml ./
RUN yarn

COPY . .

# PnP 環境では Node に .pnp.cjs を読み込ませる必要があるため
# 通常の `node` ではなく `yarn node` で起動する
CMD ["yarn", "start"]
