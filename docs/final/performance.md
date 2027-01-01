# Production preview measurements

Single mobile Lighthouse runs against local production servers. The source includes reading fades that remain deferred. Images and video are optimized and interactive features restored. LCP is in milliseconds and transferred bytes are in KiB. Lab results vary and do not measure real-user INP or public CDN conditions.

| Route | Source score | Astro score | Source LCP | Astro LCP | Source transfer | Astro transfer |
| --- | --- | --- | --- | --- | --- | --- |
| / | 100 | 100 | 904 | 752 | 392 | 166 |
| /roles | 79 | 100 | 5930 | 903 | 843 | 233 |
| /works | 90 | 100 | 3694 | 903 | 423 | 417 |
| /me | 82 | 100 | 4973 | 1427 | 716 | 646 |
| /works/opacity | 78 | 98 | 6111 | 2330 | 9504 | 2116 |
| /resume | 95 | 95 | 904 | 753 | 394 | 219 |
| /library | 76 | 98 | 7656 | 2329 | 4317 | 683 |
| /wave | — | 100 | — | 903 | — | 213 |
