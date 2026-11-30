const path = require('path');
const fs = require('fs/promises');
const { getConnection } = require('../config/db');

async function userInsert(USER){
    let connection;
    try{
        const sql = await fs.readFile(
        path.join(__dirname,'..','sql','user-insert.sql'),
        'utf8'
        )

        connection = await getConnection();

        const result = await connection.execute(
            sql.trim().replace(/;\s*$/, ''),
            {USERMAIL: USER.user_email,
             USERNAME: USER.user_name,
             USERID: USER.user_id,
             USERPASSWORD: USER.user_password
            },
            {autoCommit: true}
        )
        return result.rowsAffected;

    }catch(error){
        console.log("오류 발생:", error);
        throw error;
    }finally{
        if (connection) {
            await connection.close();
            console.log('DB 연결 종료');
        }
    }
}

async function loginUser(user_id){
    let connection;
    try{
        const sql = await fs.readFile(
        path.join(__dirname, '..', 'sql', 'user-login.sql'),
        'utf8'
    );
        connection = await getConnection();

        const result = await connection.execute(
            sql.trim().replace(/;\s*$/, ''),
            {user_id: user_id},
        )
        return result.rows;

    }catch(error){
        console.log('오류 발생:', error);
        throw error;
    }finally{
        if(connection){
            await connection.close();
            console.log('DB 연결 종료');
        }
    }
}

module.exports = { userInsert, loginUser };