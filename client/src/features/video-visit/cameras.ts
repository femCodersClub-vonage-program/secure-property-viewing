export type CameraPair = {
  front: string
  rear: string
}

// Only InputDeviceInfo says which way a camera faces, and not every browser has it
function facesTo(device: MediaDeviceInfo, direction: 'user' | 'environment'): boolean {
  if (typeof InputDeviceInfo !== 'function' || !(device instanceof InputDeviceInfo)) {
    return false
  }
  return device.getCapabilities().facingMode?.includes(direction) ?? false
}

/** The front and rear camera ids, or undefined when the device doesn't have one of each. */
export async function findCameraPair(
  currentId: string | null | undefined,
): Promise<CameraPair | undefined> {
  const devices = await navigator.mediaDevices.enumerateDevices()
  const cameras = devices.filter((device) => device.kind === 'videoinput')
  const front = cameras.find((camera) => facesTo(camera, 'user'))
  const rears = cameras.filter((camera) => facesTo(camera, 'environment'))
  // A phone can have several rear cameras: going back must return to the one the call started with
  const rear = rears.find((camera) => camera.deviceId === currentId) ?? rears[0]
  if (front === undefined || rear === undefined) {
    return undefined
  }
  return { front: front.deviceId, rear: rear.deviceId }
}
