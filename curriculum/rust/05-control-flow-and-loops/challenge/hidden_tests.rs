    #[test]
    fn sums_only_positive_values() {
        assert_eq!(sum_positive(&[3, -1, 4, 0, -5, 2]), 9);
        assert_eq!(sum_positive(&[-1, -2]), 0);
        assert_eq!(sum_positive(&[]), 0);
    }

    #[test]
    fn counts_down_in_steps() {
        assert_eq!(countdown(10, 3), vec![10, 7, 4, 1]);
        assert_eq!(countdown(6, 2), vec![6, 4, 2, 0]);
        assert_eq!(countdown(3, 1), vec![3, 2, 1, 0]);
        assert_eq!(countdown(0, 5), vec![0]);
    }

    #[test]
    fn countdown_never_panics() {
        assert_eq!(countdown(2, 10), vec![2]);
        assert_eq!(countdown(5, 0), Vec::<u32>::new());
        assert_eq!(countdown(u32::MAX, u32::MAX), vec![u32::MAX, 0]);
    }

    #[test]
    fn counts_collatz_steps() {
        assert_eq!(collatz_steps(1), Some(0));
        assert_eq!(collatz_steps(6), Some(8));
        assert_eq!(collatz_steps(27), Some(111));
        assert_eq!(collatz_steps(0), None);
    }

    #[test]
    fn finds_cells_in_row_order() {
        let grid = [[1, 2, 3], [4, 5, 2], [7, 8, 9]];
        assert_eq!(find_in_grid(&grid, 2), Some((0, 1)));
        assert_eq!(find_in_grid(&grid, 9), Some((2, 2)));
        assert_eq!(find_in_grid(&grid, 6), None);
    }
