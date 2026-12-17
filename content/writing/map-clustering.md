---
title: "When a map has too many pins"
description: "Clustering skate spots to keep Own the Spot’s Expo map responsive on iOS."
category: Engineering
date: "2018-11-27"
tags: [React Native, Expo, map clustering, Supercluster, iOS performance]
status: published
---

A skater looking for the next spot needs a pin they can tap. Somebody looking at an entire city probably wants to know which neighborhoods are worth a closer look. In the first version of the Own the Spot map, the phone was doing the work of answering the first question at both scales.

The problem showed up on iOS when we were drawing more than 300 custom marker images. That's what we saw in Own the Spot, not a magic number where every iPhone slows down.[^original] In the Expo example I gave Supercluster the part of the map on screen and the zoom level. For a group of nearby spots I drew one marker with a count; a spot on its own still got its own pin.[^libraries]

What I still like about that fix is that we didn't have to throw away any locations. We changed how many things the map tried to draw at once. The setup commands in the walkthrough are from 2018.

## Sources and notes

[^libraries]: In the [Expo example on GitHub](https://github.com/chernandez7/RN-Cluster-Example), [the map utility](https://github.com/chernandez7/RN-Cluster-Example/blob/HEAD/utils/MapUtils.js) passes bounds and zoom to `getClusters`. [react-native-maps](https://www.npmjs.com/package/react-native-maps) draws the markers; [Supercluster](https://www.npmjs.com/package/supercluster) decides which points to group.

[^original]: The “Backstory” section of my [original Medium walkthrough](https://medium.com/@chris00hernandez/map-clustering-with-react-native-expo-32644a41b399), November 27, 2018, records the platform, the custom images, and the marker count. It wasn't a controlled benchmark.
