import {env,hash,equal,uuid,validDevice,configured,pushConfigured,HttpError,assert,sb,rest,rpc,user,validSub,sanitizeJobs,send,dispatch} from '../lib/backend.js';
const query=o=>new URLSearchParams(o).toString();
const tokenOf=req=>String(req.headers.authorization||'').replace(/^Bearer /i,'');
const proofOK=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{43,128}$/.test(s);
const safeSession=j=>({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Math.floor(Date.now()/1000)+j.expires_in,user:{id:j.user.id,email:j.user.email||'',name:j.user.user_metadata?.full_name||j.user.user_metadata?.name||''}});
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');let action=req.query.action,method=req.method;
 try{
 if(method==='GET'&&action==='health')return res.status(200).json({ok:true,authConfigured:configured(),pushEnabled:configured()&&pushConfigured()});
 assert(configured(),503,'Chưa cấu hình Supabase / APP_ORIGIN');
 if(method==='GET'&&action==='public-key')return res.status(200).json({key:pushConfigured()?env.VAPID_PUBLIC_KEY:null});
 if(method==='GET'&&action==='oauth-callback'){
  let {flow,code}=req.query;assert(uuid(flow),400,'Phiên đăng nhập không hợp lệ');
  if(typeof code==='string'&&code.length<=3000)await rest('np_login',query({id:'eq.'+flow,code:'is.null',expires_at:'gt.'+new Date().toISOString()}),{method:'PATCH',data:{code}});
  return res.redirect(303,'/auth-done.html'+(typeof code==='string'?'':'?error=1'));
 }
 assert(method==='POST',405,'Method not allowed');assert(String(req.headers['content-type']||'').startsWith('application/json'),415,'JSON required');
 assert(!req.headers.origin||req.headers.origin===env.APP_ORIGIN,403,'Origin không hợp lệ');
 let b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
 if(action==='dispatch'){assert(env.CRON_SECRET?.length>=32&&equal(tokenOf(req),env.CRON_SECRET),401,'Unauthorized');assert(pushConfigured(),503,'Chưa cấu hình VAPID');return res.status(200).json(await dispatch())}
 if(action==='oauth-start'){
  assert(uuid(b.flow)&&proofOK(b.proof)&&proofOK(b.challenge),400,'Dữ liệu đăng nhập không hợp lệ');
  await rest('np_login','',{method:'POST',data:{id:b.flow,proof_hash:hash(b.proof),expires_at:new Date(Date.now()+10*60000).toISOString()}});
  let u=new URL('/auth/v1/authorize',env.SUPABASE_URL);u.search=new URLSearchParams({provider:'google',redirect_to:env.APP_ORIGIN+'/auth/callback/'+b.flow,code_challenge:b.challenge,code_challenge_method:'s256',prompt:'select_account'});return res.status(200).json({url:u.href});
 }
 if(action==='oauth-poll'){
  assert(uuid(b.flow)&&proofOK(b.proof)&&proofOK(b.verifier),400,'Dữ liệu đăng nhập không hợp lệ');
  let [row]=await rest('np_login',query({id:'eq.'+b.flow,expires_at:'gt.'+new Date().toISOString(),select:'proof_hash,code'}));assert(row&&equal(row.proof_hash,hash(b.proof)),404,'Phiên đăng nhập đã hết hạn');if(!row.code)return res.status(200).json({pending:true});
  let j=await sb('/auth/v1/token?grant_type=pkce',{method:'POST',data:{auth_code:row.code,code_verifier:b.verifier}});await rest('np_login',query({id:'eq.'+b.flow}),{method:'DELETE'});return res.status(200).json(safeSession(j));
 }
 if(action==='refresh'){assert(typeof b.refresh_token==='string'&&b.refresh_token.length<8192,400,'Phiên không hợp lệ');return res.status(200).json(safeSession(await sb('/auth/v1/token?grant_type=refresh_token',{method:'POST',data:{refresh_token:b.refresh_token}})))}
 let token=tokenOf(req),u=await user(token);
 if(action==='logout'){await sb('/auth/v1/logout?scope=local',{method:'POST',token});return res.status(200).json({ok:true})}
 if(action==='cloud-read'){if(Number.isSafeInteger(b.revision)){let [meta]=await rest('np_state','select=revision&limit=1',{service:false,token});if((meta?.revision||0)===b.revision)return res.status(200).json({revision:b.revision,unchanged:true})}let [row]=await rest('np_state','select=revision,data,updated_at&limit=1',{service:false,token});return res.status(200).json(row||{revision:0,data:null})}
 if(action==='cloud-save'){assert(Number.isSafeInteger(b.revision)&&b.revision>=0&&b.data&&typeof b.data==='object'&&!Array.isArray(b.data)&&Buffer.byteLength(JSON.stringify(b.data))<3700000,400,'Dữ liệu không hợp lệ hoặc vượt 3,7 MB');let rev=await rpc('np_save',{p_revision:b.revision,p_data:b.data},{service:false,token});assert(rev!==null,409,'Dữ liệu đã thay đổi trên thiết bị khác');return res.status(200).json({revision:rev})}
 assert(validDevice(b.device),400,'Device không hợp lệ');
 let dq=query({id:'eq.'+b.device,user_id:'eq.'+u.id}),[d]=await rest('np_devices',dq);
 if(action==='subscribe'){
  assert(pushConfigured(),503,'Chưa cấu hình VAPID');assert(validSub(b.subscription),400,'Push endpoint hoặc khóa không hợp lệ');
  if(d)await rest('np_devices',dq,{method:'PATCH',data:{subscription:b.subscription,endpoint:b.subscription.endpoint,updated_at:new Date().toISOString()}});
  else {let existing=await rest('np_devices',query({user_id:'eq.'+u.id,select:'id'}));assert(existing.length<20,409,'Tối đa 20 thiết bị');await rest('np_devices','',{method:'POST',data:{id:b.device,user_id:u.id,endpoint:b.subscription.endpoint,subscription:b.subscription}})}return res.status(200).json({ok:true});
 }
 if(action==='unsubscribe'){await rest('np_devices',dq,{method:'DELETE'});return res.status(200).json({ok:true})}
 if(action==='sync'){assert(Number.isSafeInteger(b.revision)&&b.revision>=0,400,'Revision không hợp lệ');let jobs=sanitizeJobs(b.jobs);let ok=await rpc('np_sync_jobs',{p_user:u.id,p_device:d?b.device:'',p_jobs:jobs,p_revision:b.revision});assert(ok,409,'Cần đồng bộ dữ liệu trước khi đồng bộ lịch nhắc');return res.status(200).json({ok:true,count:jobs.length,subscribed:!!d})}
 assert(d,404,'Thiết bị chưa đăng ký. Bật lại thông báo.');
 if(action==='test'){assert(!d.last_test||Date.now()-Date.parse(d.last_test)>15000,429,'Thử lại sau 15 giây');await rest('np_devices',dq,{method:'PATCH',data:{last_test:new Date().toISOString()}});try{await send(d.subscription,'test','test');return res.status(200).json({ok:true})}catch(e){if([404,410].includes(e.statusCode))await rest('np_devices',dq,{method:'DELETE'});throw new HttpError(502,'Không gửi được thông báo. Thử tắt/bật lại.')}}
 throw new HttpError(404,'Không tìm thấy API');
 }catch(e){let status=e instanceof HttpError?e.status:500;if(status>=500)console.error('NỘI+ API',action,status);return res.status(status).json({error:e instanceof HttpError?e.message:'Máy chủ không phản hồi. Thử lại.'})}
}
