# User Registration & Login Example

This project demonstrates two approaches to implementing JWT-based authentication in Express.js applications:

1. **Manual JWT handling** (`backend/index.js`)
2. **Passport.js with JWT strategy** (`backend/indexPassport.js`)

## Project Structure

```
awap-register-login-example/
├── backend/
│   ├── index.js           # Manual JWT implementation
│   ├── indexPassport.js   # Passport.js JWT implementation
│   └── package.json
└── README.md
```

## Setup

```bash
cd backend
npm install
```

## Running the Examples

### Manual JWT Version
```bash
node index.js
```

### Passport.js Version
```bash
node indexPassport.js
```

Both versions run on `http://localhost:3000`

## API Endpoints

Both implementations provide the same endpoints:

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Hello World | No |
| POST | `/users` | Register new user | No |
| POST | `/login` | Login and get JWT token | No |
| GET | `/users` | List all users | No |
| GET | `/protected-resource` | Access protected data | Yes (JWT) |

### Example Requests

**Register a user:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"userEmail": "user@example.com", "password": "password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"userEmail": "user@example.com", "password": "password123"}'
```

**Access protected resource:**
```bash
curl http://localhost:3000/protected-resource \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Comparison: Manual vs Passport.js

### Manual JWT Implementation (`index.js`)

**Protected Resource Handler (lines 77-108):**
```javascript
app.get('/protected-resource', (req, res) => {
  // 1. Manually extract Authorization header
  const headerFieldValue = req.get('Authorization');
  if(headerFieldValue == undefined) {
    res.sendStatus(401);
    return;
  }

  // 2. Manually check for Bearer prefix
  if(headerFieldValue.includes('Bearer') == false) {
    res.sendStatus(401);
    return;
  }

  // 3. Manually split and extract token
  const headerSplitResult = headerFieldValue.split(' ');
  const token = headerSplitResult[1];

  // 4. Manually verify token with try-catch
  try {
    const tokenVerifyResult = jwt.verify(token, "mysecretsignkey-dontleakthis");
    res.json({ data: "this is the protected or user specific data from this endpoint "});
  } catch (error) {
    res.sendStatus(401);
    return;
  }
})
```

**Characteristics:**
- ✅ Full control over authentication flow
- ✅ No external dependencies beyond `jsonwebtoken`
- ✅ Good for learning JWT fundamentals
- ❌ Verbose and repetitive code
- ❌ Manual error handling required
- ❌ Must reimplement for each protected route
- ❌ Easy to introduce security bugs

### Passport.js JWT Implementation (`indexPassport.js`)

**JWT Strategy Configuration (lines 19-31):**
```javascript
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_SECRET
}

passport.use(new JwtStrategy(jwtOptions, (jwt_payload, done) => {
  const user = users.find(user => user.userEmail === jwt_payload.userEmail)
  if (user) {
    return done(null, user)
  } else {
    return done(null, false)
  }
}))
```

**Protected Resource Handler (lines 102-110):**
```javascript
app.get('/protected-resource',
  passport.authenticate('jwt', { session: false }),
  (req, res) => {
    // req.user automatically populated with authenticated user
    res.json({
      data: "this is the protected or user specific data from this endpoint",
      authenticatedUser: req.user.userEmail
    })
  }
)
```

**Characteristics:**
- ✅ Clean, declarative middleware approach
- ✅ Automatic token extraction and validation
- ✅ User object automatically attached to `req.user`
- ✅ Reusable across multiple routes
- ✅ Industry-standard authentication library
- ✅ Reduces boilerplate and potential bugs
- ❌ Additional dependency (`passport`, `passport-jwt`)
- ❌ Slight learning curve for Passport concepts

## Key Differences

| Aspect | Manual (`index.js`) | Passport.js (`indexPassport.js`) |
|--------|---------------------|----------------------------------|
| **Lines of code for auth** | ~30 lines per route | ~13 lines (strategy) + 1 line per route |
| **Token extraction** | Manual string parsing | `ExtractJwt.fromAuthHeaderAsBearerToken()` |
| **Token verification** | Manual `jwt.verify()` with try-catch | Handled by Passport strategy |
| **User lookup** | Not performed | Automatic in strategy callback |
| **Error handling** | Manual status codes | Automatic 401 responses |
| **Scalability** | Must copy logic to each route | Apply middleware to any route |
| **Code readability** | Imperative, detailed | Declarative, concise |
| **User object** | Not available | Auto-populated in `req.user` |

## Which Should You Use?

### Use Manual JWT when:
- Learning JWT fundamentals
- Building a very simple app with 1-2 protected routes
- You want complete control and no additional dependencies
- Educational purposes to understand the mechanics

### Use Passport.js when:
- Building production applications
- You have multiple protected routes
- You want maintainable, tested, industry-standard code
- You may add other auth strategies later (OAuth, local, etc.)
- You want to reduce authentication boilerplate

## Security Notes

Both implementations use the same security practices:
- Passwords are hashed using `bcryptjs` with salt rounds of 10
- JWTs are signed and verified with a secret key
- Protected routes require valid JWT tokens

**Important:** In production:
- Store JWT secret in environment variables, not hardcoded
- Use HTTPS to protect tokens in transit
- Implement token expiration
- Add request validation and sanitization
- Store users in a database, not in-memory array
- Add rate limiting to prevent brute force attacks

## Dependencies

- `express` - Web framework
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT creation and verification
- `passport` - Authentication middleware (Passport version only)
- `passport-jwt` - JWT strategy for Passport (Passport version only)

## License

MIT
