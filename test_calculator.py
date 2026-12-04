import pytest

from calculator import add, multiply, subtract


@pytest.mark.parametrize(
    "operation, a, b, expected",
    [
        (add, 2, 3, 5),
        (add, -1, 1, 0),
        (subtract, 5, 3, 2),
        (multiply, 3, 4, 12),
        (multiply, -7, 0, 0),
    ],
    ids=["add-positive", "add-negative", "subtract", "multiply", "multiply-zero"],
)
def test_arithmetic(operation, a, b, expected):
    assert operation(a, b) == expected
