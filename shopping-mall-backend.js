const oracledb = require('oracledb');
const express = require('express')
const app = express();
const productRouter = require('./routes/product.routes');
const userRouter = require('./routes/user.routes');
const cartRouter = require('./routes/cart.routes');
const session = require('express-session');

app.use(express.json())
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET 환경변수가 없습니다.");
}

app.use(session({
    name: 'shop.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 30
    }
}));
app.use('/products', productRouter);
app.use('/users', userRouter);
app.use('/cart', cartRouter);


console.log('Express 로딩 성공');
console.log('OracleDB 로딩 성공');
console.log('OracleDB 버전:', oracledb.versionString);
    
app.listen(52273, function () {
    console.log('쇼핑몰 서버 시작!');
    console.log('http://localhost:52273');
});