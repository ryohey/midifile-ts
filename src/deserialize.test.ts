import assert from "assert"
import { deserialize, deserializeSingleEvent } from "./deserialize"
import { Stream } from "./stream"

describe("deserialize", () => {
  it("deserialize single event", () => {
    const bytes = new Uint8Array([144, 45, 110])
    const e = deserializeSingleEvent(new Stream(bytes))
    assert.deepStrictEqual(e, {
      type: "channel",
      subtype: "noteOn",
      channel: 0,
      deltaTime: 0,
      noteNumber: 45,
      velocity: 110,
    })
  })

  it("deserialize sequence number", () => {
    const bytes = new Uint8Array([0, 0xff, 0x00, 0x02, 0x01, 0x02])
    assert.deepStrictEqual(deserialize(new Stream(bytes)), {
      type: "meta",
      subtype: "sequenceNumber",
      deltaTime: 0,
      number: 0x0102,
    })
  })

  it("deserialize sequence number without content", () => {
    const bytes = new Uint8Array([0, 0xff, 0x00, 0x00])
    assert.deepStrictEqual(deserialize(new Stream(bytes)), {
      type: "meta",
      subtype: "sequenceNumber",
      deltaTime: 0,
      number: 0,
    })
  })
})
