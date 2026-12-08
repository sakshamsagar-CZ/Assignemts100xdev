async function runSaga(stages) { const completed=[];for(const stage of stages){try{await stage.action();completed.push(stage);}catch(error){for(let i=completed.length-1;i>=0;i--){try{await completed[i].undo();}catch(undoError){throw new Error(`Critical Failure: ${error.message} | Undo Error: ${undoError.message}`);}}throw error;}}}
module.exports = runSaga;
