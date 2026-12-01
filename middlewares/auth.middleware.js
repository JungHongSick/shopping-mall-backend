function requireAuth(req, res, next) {
    if(!req.session || !req.session.user){
        return res.status(401).json({
            message: "로그인이 필요한 서비스입니다."
        })
    }
    next();
}

module.exports = { requireAuth };

 