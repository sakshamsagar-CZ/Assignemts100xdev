function hedgedRequest(primary, secondary, timeoutMs, onComplete) {
  let settled = false;
  let primaryDone = false;
  let secondaryStarted = false;
  let secondaryDone = false;
  let primaryError;
  let secondaryError;
  let timer;

  const finish = (error, data) => {
    if (settled) return;
    if (!error) {
      settled = true;
      clearTimeout(timer);
      return onComplete(null, data);
    }
    if (primaryDone && secondaryDone) {
      settled = true;
      clearTimeout(timer);
      return onComplete(secondaryError || primaryError, null);
    }
  };

  timer = setTimeout(() => {
    secondaryStarted = true;
    try {
      secondary((error, data) => {
        secondaryDone = true;
        secondaryError = error;
        finish(error, data);
      });
    } catch (error) {
      secondaryDone = true;
      secondaryError = error;
      finish(error);
    }
    if (primaryDone) finish(primaryError);
  }, timeoutMs);

  try {
    primary((error, data) => {
      primaryDone = true;
      primaryError = error;
      if (!error) return finish(null, data);
      if (secondaryDone) finish(secondaryError);
    });
  } catch (error) {
    primaryDone = true;
    primaryError = error;
    if (secondaryDone) finish(secondaryError);
  }
}
module.exports = hedgedRequest;
