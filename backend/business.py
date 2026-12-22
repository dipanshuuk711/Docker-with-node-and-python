def get_Data():
    with open("names.txt") as f:
        content = f.read()
        name = content.split()
        return name