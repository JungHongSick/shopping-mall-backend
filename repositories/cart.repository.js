const path = require('path');
const fs = require('fs/promises');
const { getConnection } = require('../config/db');

async function addCartItem(cart){
    let connection;
    try{
        const productSelectSql = await fs.readFile(
            path.join(__dirname, '..', 'sql', 'cart-product-select.sql'),
            'utf8'
        );

        const cartSelectSql = await fs.readFile(
            path.join(__dirname, '..', 'sql', 'cart-item-select.sql'),
            'utf8'
        );

        const cartInsertSql = await fs.readFile(
            path.join(__dirname, '..', 'sql', 'cart-item-insert.sql'),
            'utf8'
        );

        const cartUpdateSql = await fs.readFile(
            path.join(__dirname, '..', 'sql', 'cart-item-update.sql'),
            'utf8'
        );

        connection = await getConnection();

        const productResult = await connection.execute(
            productSelectSql.trim().replace(/;\s*$/, ''),
            {product_number: cart.product_number},
            { autoCommit: false }
        )
        const products = productResult.rows;
        
        if(products.length === 0){
            const error = new Error('존재하지 않은 상품입니다.');
            error.code = 'PRODUCT_NOT_FOUND';
            throw error;
        }

        const productStock = products[0].PRODUCT_STOCK;

        const cartResult = await connection.execute(
            cartSelectSql.trim().replace(/;\s*$/, ''),
            { user_number: cart.user_number,
              product_number: cart.product_number},
            { autoCommit: false }
        )

        const cartItem = cartResult.rows;

        
        let existingStock;
        if(cartItem.length === 0){
            existingStock = 0;
        }else{
            existingStock = cartItem[0].CART_ITEM_STOCK;
        }
        const totalStock = existingStock + cart.cart_item_stock;

        if(totalStock > productStock){
            const error = new Error('상품 재고가 부족합니다.');
            error.code = 'INSUFFICIENT_STOCK';
            throw error;
        }

        let result;
        let isCreated;

        if(cartItem.length === 0){
            result = await connection.execute(
                cartInsertSql.trim().replace(/;\s*$/, ''),
                {
                user_number: cart.user_number,
                product_number: cart.product_number,
                cart_item_stock: cart.cart_item_stock
                },
                { autoCommit: false }
            );

            isCreated = true;

        }else{

            result = await connection.execute(
                cartUpdateSql.trim().replace(/;\s*$/, ''),
                {
                user_number: cart.user_number,
                product_number: cart.product_number,
                cart_item_stock: cart.cart_item_stock
                },
                { autoCommit: false }
            );

            isCreated = false;
        }

        if(result.rowsAffected !== 1){
            const error = new Error('장바구니 상품 추가에 실패했습니다.');
            error.code = 'CART_WRITE_FAILED';
            throw error;
        }
        
            await connection.commit();

        return{
            rowsAffected: result.rowsAffected,
            isCreated: isCreated,
            totalStock: totalStock
        };

    }catch(error){
        console.log('오류 발생:', error);

        if(connection){
            try{
                await connection.rollback();
                console.log('롤백 완료')
            }catch(rollbackerror){
                console.log('롤백 실패', rollbackerror);
            }
        }

        throw error;

    }finally{
        if(connection){
            try{
                await connection.close();
                console.log('DB 연결 종료');
            }catch(closeError){
                console.error('DB 연결 종료 실패:', closeError);
                }
            }
        }
    }

async function getCartItems(user_number){
    let connection;
    try{
        const sql = await fs.readFile(
            path.join(__dirname, '..', 'sql', 'cart-list-select.sql'),
            'utf8'
        )
        connection = await getConnection();

        const result = await connection.execute(
            sql.trim().replace(/;\s*$/, ''),
            {user_number: user_number}
        )
        return result.rows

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
module.exports = { addCartItem, getCartItems };
