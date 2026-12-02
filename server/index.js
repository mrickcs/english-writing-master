import "dotenv/config";
import express from "express"; import cors from "cors"; import OpenAI from "openai"; import {createClient} from "@supabase/supabase-js";
const app=express();app.use(cors({origin:process.env.APP_ORIGIN||"http://localhost:5173"}));app.use(express.json({limit:"80kb"}));
const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
app.post("/api/analyse",async(req,res)=>{try{
 const {essay,level,topic,essayType}=req.body;
 if(typeof essay!=="string"||essay.trim().length<30||essay.length>20000)return res.status(400).json({error:"Essay must contain 30–20,000 characters."});
 const prompt=`You are an experienced English essay-writing teacher for Malaysian school students. Evaluate English writing only; this is NOT a translation task. Do not assume an error is Malay-influenced unless the evidence supports that diagnosis. Distinguish objective grammar errors from optional style suggestions. Explain in simple age-appropriate English. Do not rewrite the whole essay. Identify each important issue and teach the student the pattern.
School level: ${level}; topic: ${topic}; type: ${essayType}.
Return valid JSON only, matching: {"overallScore":number,"categories":{"grammar":number,"sentenceConstruction":number,"vocabulary":number,"organisation":number,"content":number},"strengths":[string],"weaknesses":[string],"findings":[{"original":string,"corrected":string,"type":string,"explanation":string,"structure":string,"example":string,"practice":string,"answer":string}],"summary":string,"wordCount":number}.
Score categories out of grammar 25, sentenceConstruction 25, vocabulary 20, organisation 15, content 15 (total 100). Calibrate expectations to the school level. For every important correction include original, corrected, error type, why it is wrong, correct English structure, another example, and a short exercise with answer. Detect possible Malay-influenced English structures only where linguistically justified. Essay:
${essay}`;
 const completion=await ai.chat.completions.create({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",temperature:0.2,response_format:{type:"json_object"},messages:[{role:"system",content:"Return accurate, supportive educational feedback as JSON. Never translate the essay."},{role:"user",content:prompt}]});
 const data=JSON.parse(completion.choices[0].message.content||"{}");
 // Persist using the authenticated user's JWT. Never trust a client-supplied user_id.
 const auth=req.headers.authorization;
 if(auth?.startsWith("Bearer ")){const token=auth.slice(7);const {data:{user}}=await db.auth.getUser(token);if(user)await db.from("essays").insert({user_id:user.id,title:topic,essay_text:essay,level,essay_type:essayType,score:data.overallScore,feedback:data});}
 res.json(data);
 }catch(err){console.error(err);res.status(500).json({error:"Analysis could not be completed. Please try again."});}});
app.listen(process.env.PORT||8787,()=>console.log("Essay API listening"));
