const bcrypt = require('bcrypt');
const { userInsert } = require('../repositories/user.repository');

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
module.exports = { registerUser };