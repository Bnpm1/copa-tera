import {portal} from '../tv/portal.js'

export async function onRequest({request,env,next}) {
  return await portal(request,env,request.headers.get('CF-Connecting-IP')) ?? next()
}
