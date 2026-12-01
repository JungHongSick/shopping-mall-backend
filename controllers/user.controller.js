const bcrypt = require('bcrypt');
const { userInsert, loginUser } = require('../repositories/user.repository');

function regenerateSession(req){
    return new Promise((resolve, reject) => {
        
        req.session.regenerate((error) => {
            if(error){
                return reject(error);
            }
            resolve();
        });
    }); 
}

function saveSession(req){
    return new Promise((resolve, reject) => {
        req.session.save((error) => {
            if(error){
                return reject(error);
            }
            resolve();
        });
    });
}

function destroySession(req){
    return new Promise((resolve, reject) => {
        req.session.destroy((error) => {
            if(error){
                return reject(error);
            }
            resolve();
        });
    });
}

async function registerUser(req, res){
    try{
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!req.body ||
        typeof req.body !== 'object'||
        Array.isArray(req.body)){
        return res.status(400).json({
            message: '유효하지 않은 요청 데이터.'
        })
            }
        if(typeof req.body.user_email !== 'string'||
            req.body.user_email.trim() == ''||
            Buffer.byteLength(req.body.user_email, 'utf8') > 254 ||
            !emailRegex.test(req.body.user_email)
        ){
            return res.status(400).json({
                message: '유효하지 않은 이메일입니다.'
            })
        }

        if(typeof req.body.user_name !== 'string'||
            req.body.user_name.trim() === '' ||
            Buffer.byteLength(req.body.user_name, 'utf8') > 10
        ){
            return res.status(400).json({
                message: '유효하지 않은 이름입니다.'
            })
        }
        
        if(typeof req.body.user_id !== 'string'||
            req.body.user_id.trim() === '' ||
            Buffer.byteLength(req.body.user_id, 'utf8') > 15
        ){
            return res.status(400).json({
                message: '유효하지 않은 아이디입니다.'
            })
        }

        if(typeof req.body.user_password !== 'string'||
            req.body.user_password.length < 8 ||
            req.body.user_password.trim() === '' ||
            Buffer.byteLength(req.body.user_password, 'utf8') > 72
        ){
            return res.status(400).json({
                message: '유효하지 않은 비밀번호입니다.'
            })
        }

        const hashedPassword = await bcrypt.hash(req.body.user_password, 12);

        const rowsAffected = await userInsert({
            user_email: req.body.user_email,
            user_name: req.body.user_name,
            user_id: req.body.user_id,
            user_password: hashedPassword
        });
        return res.status(201).json({
            message: '유저 등록 성공',
            rowsAffected: rowsAffected
        });

    }catch(error){
        console.error("회원가입 오류:", error.code || error.name);

        if(error.code === 'ORA-00001'){
            return res.status(409).json({
                message: '이미 존재하는 회원입니다.'
            })
        }

        return res.status(500).json({
            message: "회원가입에 실패했습니다."
        });   
    }
}

async function userLogin(req, res){
    try{
        if(!req.body ||
            typeof req.body !== 'object'||
            Array.isArray(req.body)
        ){
            return res.status(400).json({
                message: "유효하지 않은 요청 데이터."
            })
        }

        if(typeof req.body.user_id !== 'string'||
            req.body.user_id.trim() === '' ||
            Buffer.byteLength(req.body.user_id, 'utf8') > 15
        ){
            return res.status(400).json({
                message: "유효하지 않은 아이디입니다."
            })
        }
        
        if(typeof req.body.user_password !== 'string'||
            req.body.user_password.trim() === '' ||
            req.body.user_password.length < 8 ||
            Buffer.byteLength(req.body.user_password, 'utf8') > 72
        ){
            return res.status(400).json({
                message: "유효하지 않은 비밀번호입니다."
            })
        }

        const users = await loginUser(req.body.user_id)

        if(users.length === 0){
            return res.status(401).json({
                message: "아이디 또는 비밀번호가 일치하지 않습니다."
            })
        }

        const isMatch = await bcrypt.compare(req.body.user_password, users[0].USER_PASSWORD)

        if(!isMatch){
            return res.status(401).json({
                message: "아이디 또는 비밀번호가 일치하지 않습니다."
            })
        }
        
        await regenerateSession(req);

        req.session.user = {
            user_number: users[0].USER_NUMBER,
            user_id: users[0].USER_ID,
            user_name: users[0].USER_NAME
        };

        try{
            await saveSession(req);

        }catch(error){
            try{
                await destroySession(req);

            }catch(cleanupError){
                console.error(
                "세션 정리 오류:",
                    cleanupError.message
                );
            }

            res.clearCookie('shop.sid', {
                path: '/',
                httpOnly: true,
                secure: false,
                sameSite: 'lax'
            });

            throw error;
        }

        return res.status(200).json({
            message: "로그인에 성공했습니다.",
            user: req.session.user
        });

    }catch(error){
        console.error("로그인 오류:", error.code || error.name);

        return res.status(500).json({
            message: "로그인에 실패했습니다."
        })
    }
}

    function getMe(req, res){
        return res.status(200).json({
            message: "로그인 사용자 조회 성공", 
            user: req.session.user
        });
    }

async function userLogout(req, res){
        try{
            await destroySession(req);

            res.clearCookie('shop.sid', {
                path: '/',
                httpOnly: true,
                secure: false,
                sameSite: 'lax'
            })

            return res.status(200).json({
                message: "로그아웃 성공"
            });
        }catch(error){
            console.log("로그아웃 오류", error.code || error.name);

            return res.status(500).json({
                message: "로그아웃에 실패했습니다."
            });
        }
    }
module.exports = { userLogin, registerUser, getMe, userLogout };