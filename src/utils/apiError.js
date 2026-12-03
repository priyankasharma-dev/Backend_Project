// Here we Extend the Error class to create a custom ApiError class
// Because we also want to send additional information like

import e from "express"

//  statusCode and errors array other than js Error message
class ApiError extends Error {
    constructor(
        message = "Something went wrong",
        statusCode,
        errors = [],
        stack = ""
    ){
        super(message)
        this.data = null
        this.message = message
        this.statusCode = statusCode
        this.errors = errors
        this.success = false
        //Not much important but helps in debugging
        if(stack){
            this.stack = stack
        }
        else{
            Error.captureStackTrace(this,this.constructor)
        }
    }   
}
export {ApiError}