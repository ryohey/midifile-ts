import assert from "assert"
import { deserialize } from "./deserialize"
import {
  AnyEvent,
  SequenceNumberEvent,
  SmpteOffsetEvent,
  TrackNameEvent,
} from "./event"
import { serialize } from "./serialize"
import { Stream } from "./stream"

describe("serialize", () => {
  it("serialize and deserialize", () => {
    const e: TrackNameEvent = {
      text: "Track Name",
      subtype: "trackName",
      type: "meta",
      deltaTime: 123,
    }
    const bytes = serialize(e, true)
    const e2 = deserialize(new Stream(bytes), 0, () => {})
    assert.deepStrictEqual(e, e2)
  }),
    it("serializes smpteOffset events", () => {
      const e: SmpteOffsetEvent = {
        type: "meta",
        subtype: "smpteOffset",
        deltaTime: 0,
        frameRate: 24,
        hour: 1,
        min: 0,
        sec: 0,
        frame: 0,
        subframe: 0,
      }
      const bytes = serialize(e, true)
      const e2 = deserialize(new Stream(bytes), 0, () => {})
      assert.deepStrictEqual(e, e2)
    }),
    it("serializes smpteOffset events with various time values", () => {
      const e: SmpteOffsetEvent = {
        type: "meta",
        subtype: "smpteOffset",
        deltaTime: 0,
        frameRate: 29,
        hour: 23,
        min: 59,
        sec: 58,
        frame: 20,
        subframe: 99,
      }
      const bytes = serialize(e, true)
      const e2 = deserialize(new Stream(bytes), 0, () => {})
      assert.deepStrictEqual(e, e2)
    }),
    it("serializes sequenceNumber events", () => {
      for (const number of [0, 1, 0x0102]) {
        const e: SequenceNumberEvent = {
          type: "meta",
          subtype: "sequenceNumber",
          deltaTime: 0,
          number,
        }
        const bytes = serialize(e, true)
        assert.strictEqual(bytes.length, 6)
        const e2 = deserialize(new Stream(bytes), 0, () => {})
        assert.deepStrictEqual(e, e2)
      }
    }),
    it("serializes content of 128 bytes or more", () => {
      for (const length of [127, 128, 20000]) {
        const data = new Array(length).fill(1)
        const events: AnyEvent[] = [
          {
            type: "meta",
            subtype: "text",
            deltaTime: 0,
            text: "a".repeat(length),
          },
          { type: "meta", subtype: "sequencerSpecific", deltaTime: 0, data },
          { type: "sysEx", deltaTime: 0, data },
          { type: "dividedSysEx", deltaTime: 0, data },
        ]
        for (const e of events) {
          const stream = new Stream(serialize(e, true))
          assert.deepStrictEqual(deserialize(stream, 0, () => {}), e)
          assert.ok(stream.eof())
        }
      }
    })
})
