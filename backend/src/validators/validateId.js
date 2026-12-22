

function isValidId(id){

    if (!Number.isInteger(id) || 
        id <= 0 ||
        id > 2147483647)
        return false;
    return true;
}

module.exports = {isValidId};