const fs=require('fs').promises;
async function transactionalWrite(filesData) { const outcomes=await Promise.allSettled(filesData.map(file=>fs.writeFile(file.path,file.content)));const failed=outcomes.findIndex(result=>result.status==='rejected');if(failed<0)return;const successful=filesData.filter((_,index)=>outcomes[index].status==='fulfilled');await Promise.allSettled(successful.map(file=>fs.unlink(file.path)));throw outcomes[failed].reason;}
module.exports = transactionalWrite;
