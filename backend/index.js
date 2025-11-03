const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const app = express()
const port = 3000

app.use(cors()) // Enable CORS for all routes
app.use(express.json()) // for parsing application/json

const users = [];

app.get('/', (req, res) => {
  res.send('Hello World!')
})


/* User registration endpoint.
The data will be in body as JSON:
{
    "userEmail": string,
    "password": string
} */
app.post('/users', (req, res) => {
    console.log(req.body)

    // Here you should do request body validation, to check if it in correct format

    const userEmail = req.body.userEmail;
    const password = req.body.password;

    // -Store the information for later use (the login)
    //-Password should be hashed

    //do the password hash and then store that
    const hash = bcrypt.hashSync(password, 10);

    users.push({
        userEmail,
        hash
    })

    console.log(hash)
    res.send();
})

app.post('/login', (req, res) => {
  // here you should validate the incoming request formt

  const password = req.body.password;
  const userEmail = req.body.userEmail;

  // first check if there is a user with same username
  const userSearchResult = users.find(user => user.userEmail === userEmail);
  if(userSearchResult == undefined) {
    res.sendStatus(404);
    return;
  }

  // userSearchResult has now a matching user -> next check if the hashes match
  const hashCheckResult = bcrypt.compareSync(password, userSearchResult.hash);
  if(hashCheckResult)
  {
    // yay login successful -> generate a JWT for the user
    const token = jwt.sign({ userEmail: userSearchResult.userEmail }, "mysecretsignkey-dontleakthis");
    console.log(token);

    res.json(token);
  } else {
    // sad day, login not successful
    res.sendStatus(401);
  }
})

app.get('/users', (req, res) => {
  res.json(users);
})

app.get('/protected-resource', (req, res) => {
  // this endpoint should only be accessible to logged in users - it is important and protected
  // 1. check if there is a token in the request header authorization field
  // Example of the header field:    Authorization: Bearer XXXXXXXXXXXXXXXXXXXXXXXXXXX
  const headerFieldValue = req.get('Authorization');
  if(headerFieldValue == undefined)
  {
    res.sendStatus(401);
    return;
  }

  // is bearer in the headerFieldValue
  if(headerFieldValue.includes('Bearer') == false) {
    res.sendStatus(401);
    return;
  }

  const headerSplitResult = headerFieldValue.split(' ');
  //assume that the token is correctly split from the header value
  const token = headerSplitResult[1];

  // 2. check if the token is valid 
  try {
    const tokenVerifyResult = jwt.verify(token, "mysecretsignkey-dontleakthis");

    // 3. give the content of the protected resource to the user in response
    res.json({ data: "this is the prtected or user specific data from this endpoint "});
  } catch (error) {
    res.sendStatus(401);
    return;
  }
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
