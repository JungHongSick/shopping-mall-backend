UPDATE CART_ITEMS
SET CART_ITEM_STOCK = :cart_item_stock
WHERE CART_ITEM_NUMBER =:cart_item_number
AND USER_NUMBER =:user_number;


