const { addCartItem, getCartItems } = require('../repositories/cart.repository');

async function cartAdd(req, res){
    try{
        if(!req.session?.user ||
            !Number.isSafeInteger(req.session.user.user_number) ||
            req.session.user.user_number < 1
        ){
            return res.status(401).json({
                message: '로그인이 필요합니다.'
            })
        }

        if(!req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ){
            return res.status(400).json({
                message: '유효하지 않은 데이터 요청입니다.'
            })
        }

        if( !Number.isSafeInteger(req.body.product_number) ||
            req.body.product_number < 1
        ){
            return res.status(400).json({
                message: "잘못된 상품 번호 입니다."
            })
        };

        if( !Number.isSafeInteger(req.body.cart_item_stock) ||
            req.body.cart_item_stock < 1 ||
            req.body.cart_item_stock > 99999
        ){
            return res.status(400).json({
                message: "잘못된 추가 수량 입니다."
            })
        }

        const cart = {
            user_number: req.session.user.user_number,
            product_number: req.body.product_number,
            cart_item_stock: req.body.cart_item_stock
        }

        const result = await addCartItem(cart);
        
        if(result.isCreated === true){
            return res.status(201).json({
                message: "장바구니에 상품을 추가했습니다.",
                rowsAffected: result.rowsAffected,
                totalStock: result.totalStock
            })
        }else{
            return res.status(200).json({
                message: "장바구니 상품 수량을 증가시켰습니다.",
                rowsAffected: result.rowsAffected,
                totalStock: result.totalStock
            })
        }
        
        
    }catch(error){
        if(error.code === 'PRODUCT_NOT_FOUND'){
            return res.status(404).json({
                message: '상품 조회를 실패했습니다.'
            })
        }
        if(error.code === 'INSUFFICIENT_STOCK'){
            return res.status(409).json({
                message:  '상품 재고가 부족합니다.'
            })
        }
            console.error('장바구니 상품 추가 오류:', error);

            return res.status(500).json({
                message: '장바구니 상품 추가에 실패했습니다.'
            });
    }
}

async function cartList(req, res){
    try{
    const user_number = req.session?.user?.user_number;

    if(!Number.isSafeInteger(user_number)||
        user_number < 1 
    ){
        return res.status(401).json({
            message: '잘못된 회원 정보입니다.'
        })
    }

    const result = await getCartItems(user_number);

    let total_price = 0;

    for(let i = 0; i < result.length; i++){
        total_price += result[i].SUBTOTAL;
    }
    
    return res.status(200).json({
        message: '장바구니 조회 성공',
        items: result,
        total_price: total_price
    })
    
    }catch(error){
        console.log('오류 발생:', error);
        
        return res.status(500).json({
            message: '장바구니 조회에 실패했습니다.'
        })
    }
}

module.exports = { cartAdd, cartList };