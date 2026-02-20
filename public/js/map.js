 maptilersdk.config.apiKey = mapToken;

 const coordinates = coordinate;

             const map = new maptilersdk.Map({
                container: "map",
                style: maptilersdk.MapStyle.STREETS,
                center: coordinates,
                 zoom: 9
            });

             const marker = new maptilersdk.Marker({color : 'red'})
            .setLngLat(coordinates)
            .setPopup(new maptilersdk.Popup().setHTML("HEY BRO!"))
            .addTo(map);

 
