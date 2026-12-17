---
title: "What happens at the date line?"
description: "Why a short pan across 180 degrees of longitude could crash our skate map."
category: Engineering
date: "2019-08-09"
tags: [React Native, map clustering, antimeridian]
status: published
---

Start at 179 degrees east and pan two degrees east. Now you're at 179 degrees west. The map barely moved, but subtract the two signed longitudes and the difference looks like 358 degrees. That's the seam I meant by “date line” in the original post: the antimeridian at 180 degrees, not the zigzag boundary where the calendar date changes.[^seam]

Our first map could crash when I panned across that seam. You wouldn't find that one testing around Chicago. Switching to `react-native-maps-super-cluster` fixed it in my example. The default pins seemed fine after that; our custom marker images were still a performance problem.[^original]

In the follow-up I passed the initial region, the spots, and a function to draw a marker to `ClusteredMapView`. I didn't have to keep the current region in my own React state anymore.[^component] That's why I kept [the first walkthrough](/writing/map-clustering/) too: it shows the work I no longer had to do myself. Neither post is an install guide for today.

## Sources and notes

[^seam]: The signed values are 358 degrees apart on a number line; the short arc spans the other two degrees of a 360-degree circle. NOAA's [“What is the international date line?”](https://oceanservice.noaa.gov/facts/international-date-line.html) explains why the calendar boundary only *roughly* follows the 180-degree meridian.

[^original]: In my [August 9, 2019 follow-up on Medium](https://medium.com/@chris00hernandez/map-clustering-with-react-native-expo-2-electric-boogaloo-187e591cf45c), “Why make changes?” describes the crash; “That's it! We're done.” records which issues went away and which didn't. That's a report on our app, not a diagnosis of every map crossing 180 degrees.

[^component]: The [follow-up example on GitHub](https://github.com/chernandez7/RN-Cluster-Example2) shows those three props in [the map component](https://github.com/chernandez7/RN-Cluster-Example2/blob/HEAD/App.js). The [package README](https://www.npmjs.com/package/react-native-maps-super-cluster) identifies the wrapper and its underlying clustering engine.
