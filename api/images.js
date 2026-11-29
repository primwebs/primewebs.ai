// PRIME WEBS AI — open-license image search via Openverse
// Only commercial-use licenses are requested. Attribution metadata is returned
// with every selected asset and rendered alongside it on the generated website.
const cache = new Map();
const requestBuckets = new Map();
function rateLimited(ip){
  const now=Date.now(),key=String(ip||'unknown');
  let bucket=requestBuckets.get(key);
  if(!bucket||now-bucket.started>=60000)bucket={started:now,count:0};
  bucket.count++;
  requestBuckets.set(key,bucket);
  if(requestBuckets.size>1000)requestBuckets.delete(requestBuckets.keys().next().value);
  return bucket.count>20;
}
module.exports = async (req,res) => {
  res.setHeader("Cache-Control","public, max-age=300, stale-while-revalidate=3600");
  if(req.method!=="POST")return res.status(405).json({error:"Use POST."});
  const token=String((req.headers||{}).authorization||"").replace(/^Bearer\\s+/i,"").trim();
  const supabaseUrl=String(process.env.SUPABASE_URL||"").trim().replace(/\\/+$/,"");
  const publishableKey=String(process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY||"").trim();
  if(!token)return res.status(401).json({error:"Log ind for at søge efter billeder.",images:[]});
  if(!supabaseUrl||!publishableKey)return res.status(503).json({error:"Billedsøgning er ikke konfigureret.",images:[]});
  let user;
  try{
    const auth=await fetch(supabaseUrl+"/auth/v1/user",{headers:{apikey:publishableKey,Authorization:"Bearer "+token},signal:AbortSignal.timeout(1000)});
    if(!auth.ok)return res.status(401).json({error:"Din session er udløbet.",images:[]});
    user=await auth.json();
  }catch(_){return res.status(503).json({error:"Kunne ikke kontrollere din session.",images:[]});}
  if(!user||!user.id)return res.status(401).json({error:"Ugyldig session.",images:[]});
  const ip=String(((req.headers||{})["x-forwarded-for"]||"").split(",")[0]||(req.socket&&req.socket.remoteAddress)||"unknown").trim();
  const body=req.body||{};
  const query=String(body.query||"").trim().slice(0,180);
  const limit=Math.max(1,Math.min(8,Number(body.limit)||6));
  if(!query)return res.status(400).json({error:"Image search query is required."});
  const key=query.toLowerCase()+"|"+limit;
  const cached=cache.get(key);
  if(cached&&Date.now()-cached.at<6*60*60*1000)return res.status(200).json(cached.value);
  if(rateLimited(String(user.id)+':'+ip))return res.status(429).json({error:"Image search rate limit reached. Try again shortly.",images:[]});
  try{
    const params=new URLSearchParams({q:query,page_size:String(limit),license_type:"commercial",filter_dead:"true",mature:"false",size:"large"});
    const upstream=await fetch("https://api.openverse.org/v1/images/?" + params.toString(),{headers:{"Accept":"application/json"},signal:AbortSignal.timeout(5000)});
    if(!upstream.ok)throw new Error("Openverse image search returned HTTP "+upstream.status);
    const data=await upstream.json();
    const images=(Array.isArray(data.results)?data.results:[]).filter(x=>x&&x.url&&/^https:\/\//i.test(x.url)&&x.license_url&&x.foreign_landing_url).map(x=>({
      url:x.url,
      attribution:String(x.attribution||((x.title||"Image")+" by "+(x.creator||"unknown creator")+" ("+(x.license||"open license")+").")).slice(0,240),
      creditUrl:x.foreign_landing_url,
      license:x.license,
      licenseUrl:x.license_url,
      creator:x.creator||""
    })).slice(0,limit);
    const value={images,source:"Openverse"};
    cache.set(key,{at:Date.now(),value});
    if(cache.size>300)cache.delete(cache.keys().next().value);
    return res.status(200).json(value);
  }catch(error){return res.status(503).json({error:"Image search is temporarily unavailable.",detail:String(error.message||"").slice(0,180),images:[]});}
};