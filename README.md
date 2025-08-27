## Movies Node Server

Simple Express server exposing a single GET `/movies` that returns all documents from a MongoDB `movies` collection.

### Setup

1. Create a `.env` file in the project root based on the following:

```
PORT=3000
MONGODB_URI=mongodb+srv://royshaar76:<db_password>@cluster0.wtvbnnq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB_NAME=sample_mflix
MONGODB_COLLECTION_NAME=movies
```

2. Install dependencies:

```
npm install
```

3. Start the server:

```
npm start
```

4. Fetch movies:

```
GET http://localhost:3000/movies
```

Optional health check:

```
GET http://localhost:3000/health
```


