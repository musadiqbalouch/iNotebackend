const express = require('express')
const routes = express.Router()
const Note = require('../models/Note')
const { body, validationResult } = require('express-validator');
var fetchuser = require('../middleware/fetchuser')

//Route 1:getting all the notes using get  "/api/auth/getuser" .  login required
routes.get('/fetchallnotes', fetchuser, async(req,res)=>{
    try {
         const notes = await Note.find({user:req.user.id})
       res.json(notes)
    } catch(error){
        console.error(error.message)
        res.status(500).send("Internal server error");
    }
      
})
//Route 2:add new notes using post   "/api/notes/addnotes" .  login required
routes.post('/addnotes', fetchuser,[
    body('title','enter a valid title').isLength({ min: 3 }),
    body('description','enter a valid description').isLength({ min: 3 }), ],  async(req,res)=>{
        try {
            
       
    const {title,description,tag }=req.body
        const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const note = new Note ({
      title,description,tag,user:req.user.id
    })
       const savedNote = await note.save()
    res.json(savedNote) } catch(error){
        console.error(error.message)
        res.status(500).send("Internal server error");
    }
})
//Route 3:update an existing notes using post   "/api/notes/updatenote" .  login required
routes.put('/updatenote/:id', fetchuser, async(req,res)=>{
    const {title,description,tag }=req.body
   try {
    //create a new note
    const newNote = {}
    if(title){newNote.title=title}
    if(description){newNote.description=description}
    if(tag){newNote.tag=tag}
    // find the note to be updated and update it
     let note =await Note.findById(req.params.id)
     if(!note){return res.status(404).send("not allowed")}
     if(note.user.toString()!== req.user.id){
        return res.status(401).send("not allowed")
     }
     note = await Note.findByIdAndUpdate(req.params.id,{$set:newNote},{new:true})
     res.json({note})
     } catch(error){
        console.error(error.message)
        res.status(500).send("Internal server error");
    }
    })
    //Route 4:delete an existing notes using delete   "/api/notes/deletenote" .  login required
routes.delete('/deletenote/:id', fetchuser, async(req,res)=>{
    // const {title,description,tag }=req.body
   try {
    // find the note to be deleted and delete  it
     let note =await Note.findById(req.params.id)
     if(!note){return res.status(404).send("not allowed")}
     //allow deletion only if user owns this note
     if(note.user.toString()!== req.user.id){
        return res.status(401).send("not allowed")
     }
     note = await Note.findByIdAndDelete(req.params.id)
     res.json({"Sucess":"Note Has Been Deleted" , note:note})
      } catch(error){
        console.error(error.message)
        res.status(500).send("Internal server error");
    }
      
    })
module.exports=routes