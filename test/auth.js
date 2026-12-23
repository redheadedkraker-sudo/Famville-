let cb;export const getAuth=()=>({});export const onAuthStateChanged=(a,f)=>{cb=f;f(null)};
export const signInWithEmailAndPassword=async(a,e,p)=>{if(p!=="good1")throw{code:"auth/invalid-credential"};cb({uid:e==="x@x.co"?"stranger":"u1"})};export const signOut=async()=>cb(null);
