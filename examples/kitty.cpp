#include <iostream>

int main() {
    const char* moods[] = {
        "=^.^= hello",
        "=^o^= meow",
        "=-.-= zzz"
    };
    for (auto mood : moods)
        std::cout << mood << '\n';
}
