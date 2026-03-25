package com.locationguider.backend.util;

import java.util.ArrayList;
import java.util.List;

public final class PolylineUtils {

    private PolylineUtils() {
    }

    public static List<double[]> decode(String encodedPolyline) {
        List<double[]> coordinates = new ArrayList<>();
        int index = 0;
        int latitude = 0;
        int longitude = 0;

        while (index < encodedPolyline.length()) {
            int latitudeResult = 0;
            int latitudeShift = 0;
            int byteValue;

            do {
                byteValue = encodedPolyline.charAt(index++) - 63;
                latitudeResult |= (byteValue & 0x1f) << latitudeShift;
                latitudeShift += 5;
            } while (byteValue >= 0x20);

            latitude += (latitudeResult & 1) != 0 ? ~(latitudeResult >> 1) : (latitudeResult >> 1);

            int longitudeResult = 0;
            int longitudeShift = 0;

            do {
                byteValue = encodedPolyline.charAt(index++) - 63;
                longitudeResult |= (byteValue & 0x1f) << longitudeShift;
                longitudeShift += 5;
            } while (byteValue >= 0x20);

            longitude += (longitudeResult & 1) != 0 ? ~(longitudeResult >> 1) : (longitudeResult >> 1);
            coordinates.add(new double[] {latitude / 1e5, longitude / 1e5});
        }

        return coordinates;
    }
}
