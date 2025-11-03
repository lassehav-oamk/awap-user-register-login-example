const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const passport = require('passport')
const JwtStrategy = require('passport-jwt').Strategy
const ExtractJwt = require('passport-jwt').ExtractJwt
const cors = require('cors')

const app = express()
const port = 3000

// Secret key for JWT
const JWT_SECRET = "mysecretsignkey-dontleakthis"

app.use(cors()) // Enable CORS for all routes
app.use(express.json()) // for parsing application/json
app.use(passport.initialize()) // Initialize Passport

const users = []

// Configure Passport JWT Strategy
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_SECRET
}

passport.use(new JwtStrategy(jwtOptions, (jwt_payload, done) => {
  // Find user based on the JWT payload
  const user = users.find(user => user.userEmail === jwt_payload.userEmail)

  if (user) {
    return done(null, user)
  } else {
    return done(null, false)
  }
}))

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

    const userEmail = req.body.userEmail
    const password = req.body.password

    // -Store the information for later use (the login)
    //-Password should be hashed

    //do the password hash and then store that
    const hash = bcrypt.hashSync(password, 10)

    users.push({
        userEmail,
        hash
    })

    console.log(hash)
    res.send()
})

app.post('/login', (req, res) => {
  // here you should validate the incoming request format

  const password = req.body.password
  const userEmail = req.body.userEmail

  // first check if there is a user with same username
  const userSearchResult = users.find(user => user.userEmail === userEmail)
  if(userSearchResult == undefined) {
    res.sendStatus(404)
    return
  }

  // userSearchResult has now a matching user -> next check if the hashes match
  const hashCheckResult = bcrypt.compareSync(password, userSearchResult.hash)
  if(hashCheckResult)
  {
    // yay login successful -> generate a JWT for the user
    const token = jwt.sign({ userEmail: userSearchResult.userEmail }, JWT_SECRET)
    console.log(token)

    res.json(token)
  } else {
    // sad day, login not successful
    res.sendStatus(401)
  }
})

app.get('/users', (req, res) => {
  res.json(users)
})

// Protected resource using Passport JWT authentication
app.get('/protected-resource',
  passport.authenticate('jwt', { session: false }),
  (req, res) => {
    // If we reach here, the user is authenticated via Passport
    // req.user contains the authenticated user object
    res.json({
      data: "this is the protected or user specific data from this endpoint",
      authenticatedUser: req.user.userEmail
    })
  }
)

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
