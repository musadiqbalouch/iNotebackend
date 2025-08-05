const express = require('express')
const routes = express.Router();
const User = require('../models/User')
const { body, validationResult } = require('express-validator');
const bcrypt = require ("bcryptjs");
var jwt = require('jsonwebtoken');
// var fetchuser = require('../middleware/fetchuser ');
var fetchuser = require('../middleware/fetchuser')
const JWT_SECRET = "musadiqqqqq"

//Route 1:create user using ;post "/api/auth/createuser" . no login required
routes.post('/createuser',[
    body('email','enter a valid email').isEmail(),
    body('name','enter a valid name').isLength({ min: 3 }),
    body('password','enter a valid password').isLength({ min: 3 }),
],async (req,res)=>{
   let success = false
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({   success, errors: errors.array() });
    }
    //check wheather the user with this email exist or not
    try{
    let user = await User.findOne({email:req.body.email});
    if(user){
        return res.status(400).json({error:"soory a user with this email already exists"})
    }
    //create a new user
    const salt = await bcrypt.genSaltSync(10);
    const secPass = await bcrypt.hash( req.body.password,salt)

   user= await  User.create({
      name: req.body.name,
      password: secPass,
      email: req.body.email,
    })
    const data = {
        user:{
          id:user.id
        }
    }
    const authtoken = jwt.sign(data,JWT_SECRET)
    success=true
    res.json({success,authtoken})} 
    catch(error){
        console.error(error.message)
        res.status(500).send("some error has occured ");
    }

    // Route 2: create user using ;post "/api/auth/createuser" . no login required
    
})

// // Route 2: authencticate user ;post "/api/auth/createuser" . no login required
routes.post('/login',[
    body('email','enter a valid email').isEmail(),
    body('password','password can not be blank').exists(),
],async (req,res)=>{
  let success = false
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const {email, password}=req.body
    try {
         let user = await User.findOne({email});
         if(!user){
            success=false
            return res.status(400).json({error:"please try to logi with correct credentials"})
         }
         const passwordcompare = await bcrypt.compare(password,user.password);
         if(!passwordcompare){
           success=false
             return res.status(400).json({ success ,error:"please try to logi with correct credentials"})
            
         }
         const data = {
        user:{
          id:user.id
        }
         }
          const authtoken = jwt.sign(data,JWT_SECRET);
          const success = true;
    res.json({success,authtoken})
    }  catch(error){
        console.error(error.message)
        res.status(500).send("Internal server error");
    }
})
// Route 3: get loggedin user details post "/api/auth/getuser" . login required
routes.post('/getuser', fetchuser, async (req, res) => {
  try {
     userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    res.send(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal server error");
  }
});

module.exports=routes