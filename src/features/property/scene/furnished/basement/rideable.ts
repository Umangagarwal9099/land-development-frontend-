import { Group, Vector3, type Object3D } from 'three'
import type { Ctx } from './build'
import { Lift, type Level } from './access'
import type { AccessSpec, LiftSpec } from './spec'

export function rideableLifts(
  ctx: Ctx,
  parent: Object3D,
  access: Pick<AccessSpec, 'rect' | 'face'>,
  specs: LiftSpec[],
  levels: Level[],
  parentFor: (level: number) => Object3D,
  indexStart: number,
  landingGroups: Object3D[],
) {
  const cars = new Group()
  cars.name = 'passenger_lift_cars'
  parent.add(cars)
  const lifts = specs.map((spec, i) => {
    const lift = new Lift(ctx, spec, access, levels, indexStart + i, parentFor)
    cars.add(lift.car)
    lift.park(0)
    return lift
  })

  return {
    lifts,
    tick: (dt: number, walker: Vector3 | null) => {
      let busy = false
      const rider = walker ? { position: walker } : null
      for (const lift of lifts) {
        lift.tick(dt, rider)
        busy ||= lift.busy
      }
      if (busy) {
        cars.updateMatrixWorld()
        landingGroups.forEach((group) => group.updateMatrixWorld())
      }
      return busy
    },
    liftNear: (position: Vector3) => lifts.find((lift) => lift.reachable(position)) ?? null,
  }
}
