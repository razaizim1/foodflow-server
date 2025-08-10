const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

// middlewares
app.use(cors({
    origin: ['https://b11a11-auth.web.app'],
    credentials: true,
}));

app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.jzh2fbg.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        const foodsCollection = client.db('foodShare').collection('foods');

        // create a collection
        app.post('/foods', async (req, res) => {
            const newFood = req.body;
            console.log(newFood);

            const result = await foodsCollection.insertOne(newFood);
            res.send(result);
        });

        app.get('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await foodsCollection.findOne(query);
            res.send(result);
        });

        // update food status to "requested"
        app.patch('/foods/request/:id', async (req, res) => {
            const id = req.params.id;
            const requestData = req.body;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    ...requestData,
                    status: "requested",
                }
            };
            const result = await foodsCollection.updateOne(filter, updateDoc);
            res.send(result);
        });

        app.delete('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await foodsCollection.deleteOne(query);
            res.send(result);
        });

        app.patch('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const updatedData = req.body;
            const query = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: updatedData,
            };
            const result = await foodsCollection.updateOne(query, updateDoc);
            res.send(result);
        });

        // read data
        app.get('/foods', async (req, res) => {
            const email = req.query.email;

            const query = {};

            if (email) {
                query.donorEmail = email;
            }

            const cursor = foodsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });

    } finally {
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Server is running!');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})