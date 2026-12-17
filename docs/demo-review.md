# Demo recording visual review — December 17, 2026

Subsequent user decision: "video is fine, lets start the project report".
The video is accepted by the user. The findings below preserve what the agent
could independently inspect and do not reopen the user's acceptance decision.

Video: [Google Drive recording](https://drive.google.com/file/d/1G9nfOX2q_c0fNp-o7hRlHnWCTSDgb5BI/view?usp=sharing).

The first unauthenticated request returned 401. After the user resent the link,
an unauthenticated HTTPS request returned 200 and the MP4 downloaded successfully.
File: `20261217-1937-14.8130755.mp4`; 470,084,757 bytes; duration 382 seconds
(6:22); 1920×1200; 30 fps; audio track present. The large video was kept in a
temporary review location and is not committed to Git.

Video Understanding decoded sparse frames across the recording, followed by
closer visual samples around the request, source code and invalid-target demo.
This is a frame-based review, not continuous playback. Audio input is unavailable
in this session: audio quality, narration, purpose/users discussion, explanation
of code and both members speaking remain unverified. An audio track's presence
does not prove those requirements. No sharing settings were changed.

## Observed visual evidence

| Timestamp | Observation | Evidence supported |
| --- | --- | --- |
| 0:00–0:40 sampled | Desktop form shows 16/16 enabled values, max 4, error 5%, supported target range and controls. | Current interface/defaults visible; not a new live browser test. |
| 0:55 | Search/loading state with target 654 Ω and 1 kΩ deselected. | Main-flow submission and loading feedback. |
| 1:05 | Circuit 3 of 3: 100 kΩ parallel to two series 330 Ω parts; 655.673 Ω, 0.256%, count 3, equation `100k//(330 + 330)`. | Results, navigation position, diagram, equation and Statistics presentation. |
| 1:20–1:22 | Address bar shows resistor-calculator-nu.vercel.app; responsive emulation is 400×704. Calculate request shows HTTP 200, initiator app.js:161, about 335 ms. | Deployed URL, emulated phone form and real browser request status. Not a physical-phone test or a full phone-results review. |
| 1:25 and 1:35 | DevTools Payload shows targetOhms 654, maxResistors 4, maxErrorPercent 5 and enabledValues. | Request payload visible. Server JSON response body is not confirmed by these samples. |
| 1:45 | public/app.js submit handler shows fetch('/api/calculate'), POST/JSON body, response.json() and display/error handling. | Front-end request-path code shown. Spoken explanation cannot be verified. |
| 2:00–2:30 sampled | server.js shows Express calculation route, validation, search call and JSON response assembly. | Server code section shown. The editor displays the older req.is content-type check; the later empty-body fix is documented separately in TESTING.md. |
| 2:40 | Reset/default-looking state has target 1500, max 4, error 5%, 16/16 values and cleared results. | Visible reset state; frame samples alone do not prove every intermediate action. |
| 3:05 | Target 10.1 MΩ shows range error, no circuit. | Invalid-input rejection above supported 10 MΩ maximum. |
| 3:20 | Target 654 Ω, max 1, error 5%, full catalog shows no match and no circuit. | No-solution state. |
| 4:00 | Target 654 Ω, max 4, error 5%, full catalog; best result 654.198 Ω, 0.030%, count 4; equation `220 + (470//(1k + 4.7k))`. | Statistics, mixed diagram/equation and full-catalog results. |
| 4:40 | Max 2, error 6%, 1 kΩ disabled; result 330 + 330 = 660 Ω, 0.917%, count 2; two qualifying circuits. | Search and Filter presentation; repeated components and count limit. |
| 5:20–5:40 sampled | Max 4, error 6%, 1 kΩ disabled; best 654.206 Ω, 0.031%, four parts; equation `10k//(10 + 220 + 470)`. | Filtered mixed result, component values and Statistics. |
| 6:00 | Defaults restored and results cleared. | Closing visible state. |

## Confirm before submission

- Play the Drive link while signed out, including the audio. Download/decode
  success does not establish in-browser playback or audio intelligibility.
- Confirm both Andrew and Shawn speak and explain purpose/intended users and
  the code section. The review cannot establish these audio requirements.
- Confirm the recording includes the server's JSON response in DevTools. The
  reviewed samples show the request's HTTP 200 and Payload tab, but do not
  establish a displayed Preview/Response body. If absent, add a short segment
  opening the calculate request's Response/Preview and relating it to the card.
- Use actual screenshots in the individual reports. Useful frame references:
  1:25 for the deployed URL/request payload, 3:05 for validation, 4:00 for the
  desktop mixed result and 4:40 for the count/value filters. Label video stills
  as such; 400×704 DevTools emulation is not a physical-phone screenshot.

This review does not assert that the complete demo meets every requirement or
that the recording identifies the deployed commit. It supplies timestamped
evidence for what was visible.
