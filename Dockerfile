# run the app in a container

From "alpine:latest"

workdir /app

copy package*json ./

run npm install 

copy . .

expose 3000
# build the app for production

cmd ["npm", "run", "build"]

cmd ["npm", "start"]