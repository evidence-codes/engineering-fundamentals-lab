    fn close(a: f64, b: f64) -> bool {
        (a - b).abs() < 1e-9
    }

    #[test]
    fn converts_freezing_and_boiling_points() {
        assert!(close(celsius_to_fahrenheit(0.0), 32.0), "0°C should be 32°F, got {}", celsius_to_fahrenheit(0.0));
        assert!(close(celsius_to_fahrenheit(100.0), 212.0), "100°C should be 212°F, got {}", celsius_to_fahrenheit(100.0));
    }

    #[test]
    fn converts_negative_and_fractional_values() {
        assert!(close(celsius_to_fahrenheit(-40.0), -40.0));
        assert!(close(celsius_to_fahrenheit(37.5), 99.5));
    }

    #[test]
    fn formats_a_reading_with_one_decimal_place() {
        assert_eq!(format_reading("lab", 21.5), "lab: 21.5°C / 70.7°F");
    }

    #[test]
    fn rounds_both_values() {
        assert_eq!(format_reading("freezer", -18.25), "freezer: -18.2°C / -0.9°F");
        assert_eq!(format_reading("kettle", 100.0), "kettle: 100.0°C / 212.0°F");
    }
