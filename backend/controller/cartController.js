import User from "../model/userModel.js";

const isValidCartItem = (itemId,size) =>
    typeof itemId === "string" && /^[a-f\d]{24}$/i.test(itemId) &&
    typeof size === "string" && /^[A-Z\d]{1,5}$/i.test(size)


export const addToCart = async (req,res) => {
    try {
    const {itemId, size } = req.body;
    if (!isValidCartItem(itemId,size)) {
      return res.status(400).json({ message: "Invalid cart item" });
    }

    const userData = await User.findById(req.userId);

    // Check if user exists
    if (!userData) {
      return res.status(404).json({ message: "User not found" });
    }

    // Ensure cartData is initialized
    let cartData = userData.cartData || {};

    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    await User.findByIdAndUpdate(req.userId, { cartData });

    return res.status(201).json({ message: "Added to cart" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "addToCart error" });
  }


    
}


export const UpdateCart = async (req,res) => {
     try {
         const {itemId , size , quantity } = req.body
         if(!isValidCartItem(itemId,size) || !Number.isInteger(quantity) || quantity < 0){
            return res.status(400).json({message:"Invalid cart item"})
         }
         const userData = await User.findById(req.userId)
         let cartData = await userData.cartData;

         cartData[itemId][size] = quantity

          await User.findByIdAndUpdate(req.userId,{cartData})

    return res.status(201).json({message:"cart updated"})




    } catch (error) {
         console.error(error)
    return res.status(500).json({message:"updateCart error"})
    }
    
    

    
}

export const getUserCart = async (req,res) => {

     try {
         
         const userData = await User.findById(req.userId)
         let cartData = await userData.cartData;


    return res.status(200).json(cartData)




    } catch (error) {
         console.error(error)
    return res.status(500).json({message:"getUserCart error"})
    }
    
    
}