    #[test]
    fn squares() {
        assert_eq!(square(4), 16);
        assert_eq!(square(-3), 9);
    }

    #[test]
    fn signs() {
        assert_eq!(sign(5), "positive");
        assert_eq!(sign(-2), "negative");
        assert_eq!(sign(0), "zero");
    }

    #[test]
    fn clamps_percentages() {
        assert_eq!(clamp_percent(-5), 0);
        assert_eq!(clamp_percent(55), 55);
        assert_eq!(clamp_percent(140), 100);
    }

    #[test]
    fn averages_without_truncation() {
        assert_eq!(average(&[1, 2]), 1.5);
        assert_eq!(average(&[2, 4, 9]), 5.0);
        assert_eq!(average(&[]), 0.0);
    }
